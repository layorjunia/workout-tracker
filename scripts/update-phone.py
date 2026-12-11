#!/usr/bin/env python3
"""Put the newest Sets & Steps on the iPhone with a brand-new signature, without losing any data.

    python3 scripts/update-phone.py     (or double-click "0 - UPDATE MY PHONE.command" in the project folder)

In order, stopping at the first thing that is wrong:
  1. finds the iPhone
  2. takes the newest code from GitHub, only if this folder has no unsaved changes
  3. has Apple issue a new signing profile and builds the app and widget from scratch with it
  4. checks the build is signed for this phone under the same names, so iOS keeps the app's data
  5. copies that data off the phone into backups/ (not in git; the newest 10 are kept)
  6. installs over the app that is already there. It never deletes the app.
  7. opens it and reads the data back to see that nothing is missing

Needs Xcode, node and, for new profiles, scripts/.asc-env with the App Store Connect key (git-ignored).
It does not upload or change anything on the App Store. Python standard library only.
PHONE="name" picks a phone when more than one answers.
"""
import datetime as dt
import fcntl
import json
import os
import plistlib
import re
import shlex
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
import traceback
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUNDLE = "com.layorjunia.workouttracker"
TARGETS = [BUNDLE, BUNDLE + ".widget"]
GROUP = "group." + BUNDLE
TEAM = "B4U26FR445"
SITE = "https://layorjunia-workouts.vercel.app"
APP = ROOT / "ios/build/Build/Products/Release-iphoneos/App.app"
LOGS = ROOT / "ios/build/logs"
HOLD = ROOT / "ios/build/signing-hold"
BACKUPS = ROOT / "backups/phone"
KEEP_BACKUPS = 10
PROFILES = Path.home() / "Library/Developer/Xcode/UserData/Provisioning Profiles"
# Typed in by hand or built up as history: none of these may get smaller across an update.
MUST_NOT_SHRINK = ["workouts", "tallies", "goals", "pastStepGoals", "xpEarned", "xpSpent", "rewards", "exercises",
                   "templates", "days", "bodyweight", "nutrition", "profile", "settings", "widget settings"]

os.environ["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + os.environ.get("PATH", "")
LOG = None


class Stop(Exception):
    pass


def note(text):
    if LOG:
        LOG.write(text.rstrip("\n") + "\n")
        LOG.flush()


def say(text=""):
    print(text, flush=True)
    note(text)


def run(cmd, cwd=ROOT, timeout=900):
    cmd = [str(c) for c in cmd]
    note("$ " + re.sub(r"(-authenticationKey\w+) \S+", r"\1 ...", shlex.join(cmd)))
    try:
        p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, errors="replace",
                           timeout=timeout, stdin=subprocess.DEVNULL)
    except subprocess.TimeoutExpired:
        p = subprocess.CompletedProcess(cmd, 124, "", f"timed out after {timeout}s")
    note(p.stdout + p.stderr)
    return p


# ---------- the phone ----------

def devicectl(*args, work):
    fd, out = tempfile.mkstemp(suffix=".json", dir=work)
    os.close(fd)
    p = run(["xcrun", "devicectl", *args, "--json-output", out], timeout=120)
    if p.returncode:
        return None
    try:
        return json.loads(Path(out).read_text())["result"]
    except (ValueError, KeyError):
        return None


def installed_app(dev, work):
    """The app as the phone lists it, {} when it is not installed, None when the phone cannot be reached."""
    r = devicectl("device", "info", "apps", "--device", dev, "--bundle-id", BUNDLE, work=work)
    return None if r is None else (r.get("apps") or [{}])[0]


def find_phone(work, wait=300):
    deadline, told = time.time() + wait, False
    while True:
        r = devicectl("list", "devices", work=work) or {}
        phones = [d for d in r.get("devices", [])
                  if d.get("hardwareProperties", {}).get("deviceType") == "iPhone"
                  and d.get("connectionProperties", {}).get("pairingState") == "paired"]
        want = os.environ.get("PHONE")
        if want:
            phones = [d for d in phones
                      if want in (d.get("identifier"), d.get("deviceProperties", {}).get("name"))]
        reachable = [(d, app) for d in phones for app in [installed_app(d["identifier"], work)] if app is not None]
        pick = [x for x in reachable if x[1]] or reachable
        if len(pick) == 1:
            return pick[0]
        if len(pick) > 1:
            raise Stop('more than one iPhone answers. Run it as: PHONE="its name" python3 scripts/update-phone.py')
        if time.time() > deadline:
            raise Stop("your iPhone did not answer. Unlock it, put it on the same Wi-Fi as this Mac "
                       "(or plug it in) and run this again.")
        if not told:
            say("     waiting for your iPhone: unlock it, same Wi-Fi or plugged in (Ctrl+C stops)")
            told = True
        time.sleep(5)


# ---------- the code ----------

def newest_code():
    def git(*args):
        return run(["git", *args], timeout=90)
    if git("rev-parse", "--abbrev-ref", "HEAD").stdout.strip() != "main":
        say("     the folder is not on main: building what is in it")
    elif git("status", "--porcelain").stdout.strip():
        say("     the folder has changes not saved in git yet: building it as it is")
    elif git("fetch", "--quiet", "origin", "main").returncode:
        say("     could not reach GitHub: building what is in the folder")
    elif git("merge", "--ff-only", "--quiet", "origin/main").returncode:
        say("     the folder and GitHub have drifted apart: building what is in the folder")


def version_in(text):
    m = re.search(r'VERSION\s*=\s*"(v\d+)"', text)
    return m.group(1) if m else "?"


def website_version():
    try:
        with urllib.request.urlopen(f"{SITE}/service-worker.js?t={int(time.time())}", timeout=15) as r:
            return version_in(r.read().decode(errors="replace"))
    except OSError:
        return None


# ---------- signing and building ----------

def asc_key():
    values = {}
    env_file = ROOT / "scripts/.asc-env"
    if env_file.exists():
        for line in env_file.read_text().splitlines():
            m = re.match(r"\s*(?:export\s+)?(ASC_KEY_ID|ASC_ISSUER_ID)=(\S+)", line)
            if m:
                values[m.group(1)] = m.group(2).strip("'\"")
    kid = os.environ.get("ASC_KEY_ID") or values.get("ASC_KEY_ID")
    issuer = os.environ.get("ASC_ISSUER_ID") or values.get("ASC_ISSUER_ID")
    key = Path.home() / f".appstoreconnect/private_keys/AuthKey_{kid}.p8"
    if kid and issuer and key.exists():
        return ["-authenticationKeyPath", str(key), "-authenticationKeyID", kid,
                "-authenticationKeyIssuerID", issuer]
    return []


def read_profile(path):
    raw = subprocess.run(["security", "cms", "-D", "-i", str(path)], capture_output=True,
                         stdin=subprocess.DEVNULL).stdout
    return plistlib.loads(raw)


def saved_profiles():
    """The profiles Xcode manages for this app and its widget (nobody else's)."""
    wanted = {f"{TEAM}.{t}" for t in TARGETS}
    found = []
    for f in PROFILES.glob("*.mobileprovision"):
        try:
            d = read_profile(f)
        except Exception:
            continue
        if d.get("IsXcodeManaged") and d.get("Entitlements", {}).get("application-identifier") in wanted:
            found.append(f)
    return found


def put_back_profiles():
    for f in HOLD.glob("*.mobileprovision"):
        if (PROFILES / f.name).exists():
            f.unlink()
        else:
            shutil.move(str(f), str(PROFILES / f.name))


def xcodebuild(build_number, auth):
    cmd = ["xcodebuild", "-project", "App.xcodeproj", "-scheme", "App", "-configuration", "Release",
           "-destination", "generic/platform=iOS", "-derivedDataPath", "../build",
           f"CURRENT_PROJECT_VERSION={build_number}"]
    if auth:
        cmd += ["-allowProvisioningUpdates", *auth]
    return run([*cmd, "clean", "build"], cwd=ROOT / "ios/App", timeout=1800)


def sign_and_build(build_number):
    """True when Apple issued new profiles for this build, False when the saved ones were used."""
    put_back_profiles()      # left over from a run that was cut off
    auth = asc_key()
    if auth:
        # Xcode reuses a saved profile for as long as it is valid, so set ours aside to get new ones.
        fresh = False
        HOLD.mkdir(parents=True, exist_ok=True)
        try:
            for f in saved_profiles():
                shutil.move(str(f), str(HOLD / f.name))
            fresh = xcodebuild(build_number, auth).returncode == 0
        finally:
            if not fresh:
                put_back_profiles()
        if fresh:
            shutil.rmtree(HOLD, ignore_errors=True)
            return True
        say("     Apple did not hand out a new profile: building with the saved one")
    else:
        say("     no App Store Connect key on this Mac: signing with the saved profile")
    p = xcodebuild(build_number, [])
    if p.returncode:
        errors = [x.strip() for x in (p.stdout + p.stderr).splitlines() if "error:" in x][:6]
        raise Stop("the build failed:\n   " + "\n   ".join(errors or ["see the log"]))
    return False


def check_build(udid, work):
    """Refuse anything iOS could treat as a different app. Returns [(end date in UTC, what ends)]."""
    if run(["codesign", "--verify", "--deep", "--strict", APP]).returncode:
        raise Stop("the new build's signature does not check out")
    ends = []
    for path, bundle in ((APP, TARGETS[0]), (APP / "PlugIns/StreakWidget.appex", TARGETS[1])):
        info = plistlib.loads((path / "Info.plist").read_bytes())
        profile = read_profile(path / "embedded.mobileprovision")
        ent = profile.get("Entitlements", {})
        wrong = []
        if info.get("CFBundleIdentifier") != bundle:
            wrong.append("different bundle id")
        if ent.get("application-identifier") != f"{TEAM}.{bundle}":
            wrong.append("different team")
        if GROUP not in ent.get("com.apple.security.application-groups", []):
            wrong.append("app group missing")
        if udid not in profile.get("ProvisionedDevices", []):
            wrong.append("this iPhone is not in the profile")
        if wrong:
            raise Stop(f"{path.name} is not signed the way the app on your phone expects "
                       f"({', '.join(wrong)}), so it was not installed")
        ends.append((profile["ExpirationDate"], "signing profile"))
    prefix = str(work / "cert")
    run(["codesign", "-d", f"--extract-certificates={prefix}", APP])
    p = run(["openssl", "x509", "-inform", "DER", "-in", prefix + "0", "-noout", "-enddate"])
    m = re.search(r"notAfter=(.+)", p.stdout)
    if m:
        ends.append((dt.datetime.strptime(m.group(1).strip(), "%b %d %H:%M:%S %Y %Z"), "developer certificate"))
    return ends


# ---------- the data ----------

def phone_files(dev, domain, ident, work):
    """The paths of the files (not folders) in one of the app's containers."""
    r = devicectl("device", "info", "files", "--device", dev, "--domain-type", domain,
                  "--domain-identifier", ident, work=work)
    if r is None:
        raise Stop("could not look at the app's data on the phone. Unlock it and run this again.")
    return {(f.get("relativePath") or f.get("name") or "").strip("/") for f in r.get("files", [])
            if not (f.get("resources") or {}).get("isDirectory")}


def copy_off(dev, domain, ident, source, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    p = run(["xcrun", "devicectl", "device", "copy", "from", "--device", dev, "--domain-type", domain,
             "--domain-identifier", ident, "--source", source, "--destination", dest], timeout=600)
    if p.returncode:
        raise Stop("could not copy the app's data off the phone. Unlock it and run this again.")


def copy_data(dev, into, work):
    files = phone_files(dev, "appDataContainer", BUNDLE, work)
    # The web app's storage (the service worker's file cache beside it holds nothing of yours), the app's
    # settings and documents. Only what holds a file: the copy tool fails on an empty folder.
    web = r"(Library/WebKit/WebsiteData/Default/[^/]+/[^/]+/(?:LocalStorage|IndexedDB|origin))(?:/.*)?"
    wanted = {m.group(1) for m in (re.fullmatch(web, f) for f in files) if m}
    if not any(p.endswith("/LocalStorage") for p in wanted):
        raise Stop("the app's saved data is not where it was expected, so nothing was changed")
    for top in ("Library/WebKit/WebsiteData/Default/salt", "Library/Preferences", "Documents"):
        if top in files or any(f.startswith(top + "/") for f in files):
            wanted.add(top)
    for p in sorted(wanted):
        copy_off(dev, "appDataContainer", BUNDLE, p, into / "app" / p)
    group = phone_files(dev, "appGroupDataContainer", GROUP, work)
    if any(f.startswith("Library/Preferences/") for f in group):
        copy_off(dev, "appGroupDataContainer", GROUP, "Library/Preferences", into / "widget/Library/Preferences")


def records(folder):
    """How much of everything is in a copy of the data. Stops if the copy cannot be read."""
    counts = {}
    try:
        for db in folder.rglob("localstorage.sqlite3"):
            # Opening a database rewrites its files, so open a throwaway copy.
            with tempfile.TemporaryDirectory(dir=folder.parent) as t:
                for suffix in ("", "-wal", "-shm"):
                    src = db.with_name(db.name + suffix)
                    if src.exists():
                        shutil.copy(src, Path(t) / src.name)
                con = sqlite3.connect(str(Path(t) / db.name))
                try:
                    if con.execute("pragma quick_check").fetchone()[0] != "ok":
                        raise Stop("the copy of your data is damaged")
                    for key, value in con.execute("select key, value from ItemTable"):
                        if not key.startswith("workout-tracker:"):
                            continue
                        text = value.decode("utf-16-le", "replace") if isinstance(value, bytes) else str(value)
                        try:
                            data = json.loads(text)
                        except ValueError:
                            continue
                        if isinstance(data, dict):
                            for name, v in data.items():
                                if isinstance(v, (list, dict)):
                                    counts[name] = counts.get(name, 0) + len(v)
                finally:
                    con.close()
        for f in folder.rglob("group.*.plist"):
            counts["widget settings"] = len(plistlib.loads(f.read_bytes()))
    except (sqlite3.Error, plistlib.InvalidFileException) as e:
        raise Stop(f"the copy of your data cannot be read ({e})")
    return counts


def backup(dev, stamp, work):
    folder = work / "before"
    for attempt in (1, 2):          # a copy taken mid-write fails its check; the second one will not
        try:
            copy_data(dev, folder, work)
            counts = records(folder)
            break
        except Stop:
            if attempt == 2:
                raise
            shutil.rmtree(folder, ignore_errors=True)
            time.sleep(5)
    BACKUPS.mkdir(parents=True, exist_ok=True)
    saved = Path(shutil.make_archive(str(BACKUPS / stamp), "zip", root_dir=folder))
    with zipfile.ZipFile(saved) as z:
        if z.testzip():
            raise Stop("the saved copy of your data did not verify")
    for old in sorted(BACKUPS.glob("20??-??-??-*.zip"))[:-KEEP_BACKUPS]:
        old.unlink()
    return saved, counts


# ---------- installing ----------

def install(dev):
    deadline, told = time.time() + 300, False
    while True:
        p = run(["xcrun", "devicectl", "device", "install", "app", "--device", dev, APP], timeout=600)
        if p.returncode == 0:
            return
        text = p.stdout + p.stderr
        passing = re.search(r"locked|unlock|tunnel|timed out|not.{0,20}connected|unavailable|connection", text, re.I)
        if not passing or time.time() > deadline:
            lines = [x.strip() for x in text.splitlines() if re.search(r"error|failed|reason", x, re.I)][:4]
            raise Stop("the install did not go through. The app on your phone is as it was; do not delete it.\n   "
                       + "\n   ".join(lines))
        if not told:
            say("     the phone is not ready: unlock it and keep it near the Mac...")
            told = True
        time.sleep(8)


def launch(dev):
    p = run(["xcrun", "devicectl", "device", "process", "launch", "--device", dev, BUNDLE], timeout=90)
    if p.returncode == 0:
        return True
    if re.search(r"locked|unlock", p.stdout + p.stderr, re.I):
        say("     installed. The phone is locked, so open the app yourself.")
    else:
        say("     installed, but it would not open: unplug the cable (if one is in), let the phone\n"
            "     reconnect over Wi-Fi, then open it.")
    return False


def long_date(utc):
    d = utc.replace(tzinfo=dt.timezone.utc).astimezone()
    return f"{d:%B} {d.day}, {d.year}"


def update(work, stamp, build_number):
    say("1/6  Looking for your iPhone")
    phone, app = find_phone(work)
    dev = phone["identifier"]
    say(f"     found {phone.get('deviceProperties', {}).get('name', 'it')}")

    say("2/6  Getting the newest version")
    newest_code()
    version = version_in((ROOT / "service-worker.js").read_text())
    live = website_version()
    say(f"     this folder has {version}" + (f"; the website the app loads has {live}" if live else ""))

    say("3/6  Building and signing (a few minutes)")
    if not (ROOT / "node_modules/.bin/cap").exists():
        run(["npm", "install"], timeout=900)
    p = run(["npm", "run", "cap:sync"], timeout=600)
    if p.returncode:
        raise Stop("could not prepare the web files:\n" + (p.stdout + p.stderr)[-600:])
    fresh = sign_and_build(build_number)
    ends = check_build(phone["hardwareProperties"]["udid"], work)
    say("     built and signed with " + ("a new profile from Apple" if fresh else "the saved profile"))

    say("4/6  Saving a copy of your data")
    saved, before = None, {}
    if app:
        saved, before = backup(dev, stamp, work)
        say(f"     saved to {saved.relative_to(ROOT)}")
    else:
        say("     the app is not on this phone yet, so there is nothing to copy")

    say("5/6  Installing over the app on your phone")
    install(dev)
    now_there = installed_app(dev, work) or {}
    if now_there.get("bundleVersion") != build_number:
        say(f"     note: the phone reports build {now_there.get('bundleVersion')}, expected {build_number}")
    opened = launch(dev)

    say("6/6  Checking your data")
    problem = None
    if before:
        time.sleep(6)
        try:
            copy_data(dev, work / "after", work)
            after = records(work / "after")
            lost = [f"{k}: {before[k]} before, {after.get(k, 0)} now"
                    for k in MUST_NOT_SHRINK if k in before and after.get(k, 0) < before[k]]
            if lost:
                problem = "something is smaller than before: " + "; ".join(lost)
            else:
                say(f"     {after.get('workouts', 0)} workouts, {after.get('goals', 0)} goals, "
                    f"{after.get('tallies', 0)} goal entries: nothing is missing")
        except Stop as e:
            problem = f"it could not be read back just now ({e})"
    else:
        say("     nothing to compare with")

    end, what = min(ends)
    days = (end - dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)).days
    say()
    say("DONE" if not problem else "INSTALLED, BUT CHECK THE DATA")
    say(f"  Sets & Steps {version} is on your iPhone" + (" and it opened" if opened else "") + f" (build {build_number}).")
    say(f"  Signing is good until {long_date(end)} ({what}).")
    if days < 60:
        say(f"  That is {days} days away: ask for the {what} to be renewed.")
    if problem:
        say(f"  {problem}")
    if saved:
        say(f"  The copy of your data from before the install: {saved.relative_to(ROOT)}")
    return 1 if problem else 0


def main():
    global LOG
    now = dt.datetime.now()
    stamp = now.strftime("%Y-%m-%d-%H%M%S")
    build_number = f"{now:%y%m%d}.{now.hour * 100 + now.minute}"      # always rises
    LOGS.mkdir(parents=True, exist_ok=True)
    (ROOT / "scratch").mkdir(exist_ok=True)
    lock = open(ROOT / "ios/build/update-phone.lock", "w")
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        print("An update is already running. Wait for it to finish.")
        return 1
    log_path = LOGS / f"update-phone-{stamp}.log"
    for old in sorted(LOGS.glob("update-phone-*.log"))[:-19]:
        old.unlink()
    work = Path(tempfile.mkdtemp(prefix="update-phone.", dir=ROOT / "scratch"))
    with open(log_path, "w") as LOG:
        try:
            return update(work, stamp, build_number)
        except Stop as e:
            say(f"\nSTOPPED: {e}")
        except KeyboardInterrupt:
            say("\nSTOPPED by you.")
        except Exception:
            note(traceback.format_exc())
            say("\nSTOPPED: something unexpected went wrong.")
        finally:
            shutil.rmtree(work, ignore_errors=True)
        say(f"The full log is {log_path.relative_to(ROOT)}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
