#!/usr/bin/env python3
"""The install link for other people's iPhones: https://sets-and-steps.vercel.app

    python3 scripts/install-link.py              add the iPhone that is plugged in, rebuild, publish
    python3 scripts/install-link.py --rebuild    only rebuild and publish: after a change under ios/,
                                                 or once a year to renew the signing
    (or double-click "0 - ADD A PHONE.command" in the project folder)

The link carries an Ad Hoc build, which installs only on phones named in its signing profile. So a new
phone is registered with Apple (100 iPhones a year), new profiles are issued naming every phone, and the
app and widget are built, signed and put on Vercel with an install page. Changes to the web app need
none of this: the installed app loads the website. Nothing on the App Store is touched.

Needs Xcode, node, the vercel command signed in, and scripts/.asc-env with the App Store Connect key
(git-ignored). Python standard library only. Shares its helpers with update-phone.py.
"""
import base64
import datetime as dt
import fcntl
import hashlib
import importlib.util
import json
import plistlib
import re
import shutil
import subprocess
import sys
import tempfile
import time
import traceback
import urllib.error
import urllib.request
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("update_phone", ROOT / "scripts/update-phone.py")
up = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(up)
say, run, note, Stop = up.say, up.run, up.note, up.Stop

LINK = "https://sets-and-steps.vercel.app"
VERCEL_PROJECT, VERCEL_TEAM = "sets-and-steps", "layor-junia"
IPA_NAME = "SetsAndSteps.ipa"
PROFILE_NAMES = {up.TARGETS[0]: "Workout Tracker AdHoc", up.TARGETS[1]: "Workout Widget AdHoc"}
OUT = ROOT / "ios/build/adhoc"
SITE_DIR = OUT / "site"
PROFILE_DIRS = [Path.home() / "Library/MobileDevice/Provisioning Profiles", up.PROFILES]

PAGE = """<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="format-detection" content="telephone=no">
<title>Sets &amp; Steps</title>
<link rel="apple-touch-icon" href="/icon-180.png">
<style>
  :root {{ color-scheme: dark; }}
  body {{ margin:0; min-height:100vh; display:flex; justify-content:center; align-items:center;
         background:#0b0d10; color:#eef0f4; font:16px/1.5 -apple-system, system-ui, sans-serif; padding:24px; }}
  main {{ max-width:22rem; text-align:center; }}
  img {{ width:96px; height:96px; border-radius:22px; }}
  h1 {{ margin:16px 0 20px; font-size:2rem; }}
  a.button {{ display:block; padding:15px; border-radius:14px; background:#4a7dff; color:#fff;
             font-weight:700; text-decoration:none; }}
  ol {{ text-align:left; padding-left:20px; color:#9aa3b2; margin:24px 0; }}
  li {{ margin:8px 0; }}
  a {{ color:#7fa4ff; }}
  small {{ color:#5d6673; }}
</style></head>
<body><main>
  <img src="/icon-180.png" alt="">
  <h1>Sets &amp; Steps</h1>
  <a class="button" href="itms-services://?action=download-manifest&amp;url={link}/manifest.plist">Install on this iPhone</a>
  <ol>
    <li>Open this page in Safari, tap the button, then Install. The app appears on your Home Screen.</li>
    <li>If it will not open, turn on Settings &rsaquo; Privacy &amp; Security &rsaquo; Developer Mode.</li>
    <li>If it will not install, your iPhone is not on the list yet. Ask whoever sent you this link.</li>
  </ol>
  <p><a href="{web}">Or use it in the browser</a></p>
  <small>Version {version} ({build}) &middot; {size:.1f} MB</small>
</main></body></html>
"""


# ---------- Apple ----------

class Apple:
    """The App Store Connect API, used here for devices, certificates and signing profiles only."""

    def __init__(self, auth):
        if not auth:
            raise Stop("no App Store Connect key on this Mac (scripts/.asc-env and ~/.appstoreconnect/private_keys)")
        self.key, self.kid, self.issuer = auth[1], auth[3], auth[5]

    def token(self):
        def b64(data):
            return base64.urlsafe_b64encode(data).rstrip(b"=")
        now = int(time.time())
        head = b64(json.dumps({"alg": "ES256", "kid": self.kid, "typ": "JWT"}).encode())
        claims = b64(json.dumps({"iss": self.issuer, "iat": now, "exp": now + 900,
                                 "aud": "appstoreconnect-v1"}).encode())
        message = head + b"." + claims
        der = subprocess.run(["openssl", "dgst", "-sha256", "-sign", self.key], input=message,
                             capture_output=True, check=True).stdout
        # openssl answers with two DER integers; the token wants each as 32 bytes
        at, raw = 2, b""
        for _ in range(2):
            size = der[at + 1]
            raw += int.from_bytes(der[at + 2:at + 2 + size], "big").to_bytes(32, "big")
            at += 2 + size
        return (message + b"." + b64(raw)).decode()

    def call(self, path, method="GET", body=None):
        request = urllib.request.Request(
            "https://api.appstoreconnect.apple.com" + path, method=method,
            data=None if body is None else json.dumps(body).encode(),
            headers={"Authorization": f"Bearer {self.token()}", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                text = response.read()
        except urllib.error.HTTPError as e:
            text = e.read().decode(errors="replace")
            note(text)
            if "PLA_NOT_ACCEPTED" in text or "agreement" in text.lower():
                raise Stop("Apple wants its newest agreement accepted first: sign in at "
                           "developer.apple.com/account, accept it, and run this again.")
            try:
                detail = json.loads(text)["errors"][0]["detail"]
            except (ValueError, KeyError, IndexError):
                detail = text[:300]
            raise Stop(f"Apple refused: {detail}")
        except OSError as e:
            raise Stop(f"could not reach Apple ({e})")
        return json.loads(text) if text else {}


# ---------- phones ----------

def phone_list(apple):
    """Every iPhone and iPad on the team's list at Apple."""
    return [d for d in apple.call("/v1/devices?limit=200")["data"]
            if d["attributes"]["platform"] == "IOS"
            and d["attributes"].get("deviceClass") in (None, "IPHONE", "IPAD", "IPOD")]


def plugged_in(work):
    r = up.devicectl("list", "devices", work=work) or {}
    return [d for d in r.get("devices", [])
            if d.get("hardwareProperties", {}).get("deviceType") in ("iPhone", "iPad")
            and d.get("connectionProperties", {}).get("transportType") == "wired"]


def label(d):
    return d.get("deviceProperties", {}).get("name") or d.get("hardwareProperties", {}).get("deviceType") or "iPhone"


def new_phone(apple, work):
    """The plugged-in phone that is not on the list yet, or None when only a rebuild is wanted."""
    known = {d["attributes"]["udid"].upper() for d in phone_list(apple)}
    while True:
        cabled = plugged_in(work)
        unpaired = [d for d in cabled if d.get("connectionProperties", {}).get("pairingState") != "paired"]
        if unpaired:
            say("     tap Trust on the phone that is plugged in, and enter its passcode")
            for d in unpaired:
                run(["xcrun", "devicectl", "manage", "pair", "--device", d["identifier"]], timeout=120)
            cabled = plugged_in(work)
        fresh = [d for d in cabled
                 if d.get("hardwareProperties", {}).get("udid", "").upper() not in known | {""}]
        if len(fresh) == 1:
            return fresh[0]
        if len(fresh) > 1:
            raise Stop("two new phones are plugged in. Plug them in one at a time.")
        for d in cabled:
            say(f"     {label(d)} is plugged in and already on the list")
        say("     Plug in the new iPhone with a cable, unlock it, tap Trust, then press Return.")
        try:
            answer = input("     (No new phone? Type r, then Return, to only rebuild the link.) ")
        except EOFError:
            raise Stop("no new phone is plugged in. To only rebuild: python3 scripts/install-link.py --rebuild")
        if answer.strip().lower() == "r":
            return None


def register(apple, phone):
    udid = phone["hardwareProperties"]["udid"]
    apple.call("/v1/devices", "POST", {"data": {"type": "devices", "attributes": {
        "name": label(phone)[:50], "platform": "IOS", "udid": udid}}})
    entry = next((d for d in phone_list(apple) if d["attributes"]["udid"].upper() == udid.upper()), None)
    if not entry or entry["attributes"]["status"] != "ENABLED":
        raise Stop(f"Apple is still processing {label(phone)} (that can take a day or two). "
                   "Run this again later and type r.")


# ---------- signing and building ----------

def keychain_certificate(apple):
    """Apple's id for the distribution certificate whose private key is on this Mac."""
    found = run(["security", "find-identity", "-v", "-p", "codesigning"]).stdout
    mine = set(re.findall(r'\b([0-9A-F]{40}) "Apple Distribution:[^"\n]*\(' + up.TEAM + r'\)"', found))
    for c in apple.call("/v1/certificates?limit=200")["data"]:
        content = c["attributes"].get("certificateContent")
        if content and hashlib.sha1(base64.b64decode(content)).hexdigest().upper() in mine:
            return c["id"]
    raise Stop("there is no Apple Distribution certificate on this Mac: make one in "
               "Xcode > Settings > Accounts > Manage Certificates")


def issue_profiles(apple, certificate, phones):
    """New Ad Hoc profiles for the app and widget, naming every phone on the list."""
    bundles = {b["attributes"]["identifier"]: b["id"] for b in apple.call("/v1/bundleIds?limit=200")["data"]}
    existing = {p["attributes"]["name"]: p["id"] for p in apple.call("/v1/profiles?limit=200")["data"]}
    # an older copy on this Mac under the same name could be picked instead of the new one
    for folder in PROFILE_DIRS:
        for f in folder.glob("*.mobileprovision"):
            try:
                if up.read_profile(f).get("Name") in PROFILE_NAMES.values():
                    f.unlink()
            except Exception:
                continue
    PROFILE_DIRS[0].mkdir(parents=True, exist_ok=True)
    for bundle, name in PROFILE_NAMES.items():
        if bundle not in bundles:
            raise Stop(f"Apple has no App ID for {bundle}: run the phone update once first")
        if name in existing:
            apple.call(f"/v1/profiles/{existing[name]}", "DELETE")
        made = apple.call("/v1/profiles", "POST", {"data": {
            "type": "profiles", "attributes": {"name": name, "profileType": "IOS_APP_ADHOC"},
            "relationships": {
                "bundleId": {"data": {"type": "bundleIds", "id": bundles[bundle]}},
                "certificates": {"data": [{"type": "certificates", "id": certificate}]},
                "devices": {"data": [{"type": "devices", "id": d["id"]} for d in phones]}}}})
        attributes = made["data"]["attributes"]
        target = PROFILE_DIRS[0] / f"{attributes['uuid']}.mobileprovision"
        target.write_bytes(base64.b64decode(attributes["profileContent"]))


def xcode_errors(p, what):
    lines = [x.strip() for x in (p.stdout + p.stderr).splitlines() if "error:" in x][:6]
    raise Stop(f"the {what} failed:\n   " + "\n   ".join(lines or ["see the log"]))


def build(auth, build_number):
    if not (ROOT / "node_modules/.bin/cap").exists():
        run(["npm", "install"], timeout=900)
    p = run(["npm", "run", "cap:sync"], timeout=600)
    if p.returncode:
        raise Stop("could not prepare the web files:\n" + (p.stdout + p.stderr)[-600:])
    archive, export = OUT / "App.xcarchive", OUT / "export"
    shutil.rmtree(archive, ignore_errors=True)
    shutil.rmtree(export, ignore_errors=True)
    OUT.mkdir(parents=True, exist_ok=True)
    p = run(["xcodebuild", "-project", "App.xcodeproj", "-scheme", "App", "-configuration", "Release",
             "-destination", "generic/platform=iOS", "-derivedDataPath", "../build", "-archivePath", archive,
             f"CURRENT_PROJECT_VERSION={build_number}", "-allowProvisioningUpdates", *auth, "clean", "archive"],
            cwd=ROOT / "ios/App", timeout=1800)
    if p.returncode:
        xcode_errors(p, "build")
    options = OUT / "ExportOptions.plist"
    options.write_bytes(plistlib.dumps({
        "method": "release-testing", "teamID": up.TEAM, "signingStyle": "manual",
        "signingCertificate": "Apple Distribution", "provisioningProfiles": PROFILE_NAMES}))
    p = run(["xcodebuild", "-exportArchive", "-archivePath", archive, "-exportPath", export,
             "-exportOptionsPlist", options], timeout=900)
    ipas = list(export.glob("*.ipa"))
    if p.returncode or not ipas:
        xcode_errors(p, "signing")
    return ipas[0]


def check(ipa, phone, work):
    """Refuse to publish anything that is not this app, or that the new phone could not install."""
    opened = work / "ipa"
    if run(["ditto", "-x", "-k", ipa, opened]).returncode:
        raise Stop("could not open the finished app to check it")
    app = opened / "Payload/App.app"
    if run(["codesign", "--verify", "--deep", "--strict", app]).returncode:
        raise Stop("the finished app's signature does not check out")
    ends = []
    for path, bundle in ((app, up.TARGETS[0]), (app / "PlugIns/StreakWidget.appex", up.TARGETS[1])):
        info = plistlib.loads((path / "Info.plist").read_bytes())
        profile = up.read_profile(path / "embedded.mobileprovision")
        ent = profile.get("Entitlements", {})
        if info.get("CFBundleIdentifier") != bundle or ent.get("application-identifier") != f"{up.TEAM}.{bundle}":
            raise Stop(f"{path.name} is signed under a different name")
        if up.GROUP not in ent.get("com.apple.security.application-groups", []):
            raise Stop(f"{path.name} lost its app group")
        if phone and phone["hardwareProperties"]["udid"] not in profile.get("ProvisionedDevices", []):
            raise Stop(f"the new phone is not in {path.name}'s profile")
        ends.append(profile["ExpirationDate"])
    version = plistlib.loads((app / "Info.plist").read_bytes()).get("CFBundleShortVersionString", "1.0")
    return version, min(ends)


# ---------- publishing ----------

def fetch(url, method="GET"):
    request = urllib.request.Request(f"{url}?t={int(time.time())}", method=method)
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.headers, response.read()


def publish(ipa, version, build_number):
    SITE_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy(ipa, SITE_DIR / IPA_NAME)
    for icon in ("icon-180.png", "icon-512.png"):
        shutil.copy(ROOT / icon, SITE_DIR / icon)
    (SITE_DIR / "manifest.plist").write_bytes(plistlib.dumps({"items": [{
        "assets": [{"kind": "software-package", "url": f"{LINK}/{IPA_NAME}"},
                   {"kind": "display-image", "url": f"{LINK}/icon-180.png"},
                   {"kind": "full-size-image", "url": f"{LINK}/icon-512.png"}],
        "metadata": {"bundle-identifier": up.BUNDLE, "bundle-version": version,
                     "kind": "software", "title": "Sets & Steps"}}]}))
    size = (SITE_DIR / IPA_NAME).stat().st_size
    (SITE_DIR / "index.html").write_text(PAGE.format(link=LINK, web=up.SITE, version=version,
                                                     build=build_number, size=size / 1e6))
    # Its own Vercel project, named on each deploy rather than "linked": linking from inside this folder
    # could tie it to the GitHub repository, and then every push would replace this page with the web app.
    run(["vercel", "project", "add", VERCEL_PROJECT, "--scope", VERCEL_TEAM], cwd=SITE_DIR, timeout=120)
    p = run(["vercel", "deploy", "--prod", "--yes", "--scope", VERCEL_TEAM, "--project", VERCEL_PROJECT],
            cwd=SITE_DIR, timeout=900)
    if p.returncode:
        raise Stop("Vercel did not take it:\n" + (p.stdout + p.stderr)[-600:])
    for _ in range(12):           # the page people open has to be ours, and the new build
        try:
            manifest = fetch(f"{LINK}/manifest.plist")[1]
            headers = fetch(f"{LINK}/{IPA_NAME}", "HEAD")[0]
            if up.BUNDLE.encode() in manifest and int(headers.get("Content-Length") or 0) == size:
                return
        except OSError:
            pass
        time.sleep(5)
    raise Stop(f"published, but {LINK} is not serving the new build. Look at the project "
               f"{VERCEL_PROJECT} (team {VERCEL_TEAM}) on vercel.com.")


# ---------- the whole thing ----------

def make_link(work, build_number, rebuild):
    auth = up.asc_key()
    apple = Apple(auth)
    if run(["vercel", "whoami"], timeout=60).returncode:
        raise Stop("the vercel command is not signed in on this Mac: run  vercel login  and try again")
    phone = None
    if not rebuild:
        say("1/4  Looking for the new iPhone")
        phone = new_phone(apple, work)
        if phone:
            register(apple, phone)
            say(f"     added {label(phone)} to the app's list at Apple")
    say("2/4  New signing profiles for every phone on the list")
    phones = [d for d in phone_list(apple) if d["attributes"]["status"] == "ENABLED"]
    issue_profiles(apple, keychain_certificate(apple), phones)
    say("3/4  Building and signing (a few minutes)")
    ipa = build(auth, build_number)
    version, ends = check(ipa, phone, work)
    say("4/4  Publishing the link")
    publish(ipa, version, build_number)
    say()
    say("DONE")
    say(f"  Install link: {LINK}")
    say("  It installs on: " + ", ".join(d["attributes"]["name"].strip() for d in phones))
    if phone:
        say(f"  Now on {label(phone)}: Settings > Privacy & Security > Developer Mode > on (it restarts),")
        say("  then open the link in Safari and tap Install.")
    say(f"  Signing is good until {up.long_date(ends)}. Run this again before then: after that date the")
    say("  copies installed from the link stop opening until they tap Install again (their data stays).")
    return 0


def main():
    rebuild = "--rebuild" in sys.argv[1:]
    now = dt.datetime.now()
    build_number = f"{now:%y%m%d}.{now.hour * 100 + now.minute}"
    up.LOGS.mkdir(parents=True, exist_ok=True)
    (ROOT / "scratch").mkdir(exist_ok=True)
    lock = open(ROOT / "ios/build/update-phone.lock", "w")          # one build of the app at a time
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        print("An update is already running. Wait for it to finish.")
        return 1
    log_path = up.LOGS / f"install-link-{now:%Y-%m-%d-%H%M%S}.log"
    for old in sorted(up.LOGS.glob("install-link-*.log"))[:-9]:
        old.unlink()
    work = Path(tempfile.mkdtemp(prefix="install-link.", dir=ROOT / "scratch"))
    with open(log_path, "w") as up.LOG:
        try:
            return make_link(work, build_number, rebuild)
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
