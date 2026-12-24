// Friends, shown under Goals > Friends: invite someone, see what they share, choose what they see of yours.
// Storage is firebase-sync.js (window.WorkoutSync.social) behind the rules in firebase/firestore.rules;
// what gets shared is built by app.js (window.ShareData). Adding someone lets them see your shared
// progress; you see theirs once they accept.
(function () {
  "use strict";
  const PENDING_KEY = "workout-tracker:pendingAdd";   // the name from an invite link, until there's an account to add it from
  const SUPPORT = "jacob@illuminatedrones.com";
  const api = () => window.WorkoutSync?.social || null;

  let user = null;          // the signed-in account
  let mine = null;          // { handle, friends: { uid: {handle, name, at} }, blocked: [uid], blockedNames }
  let requests = [];        // invitations waiting for an answer: { from, handle, name, at }
  const cards = new Map();  // friend uid -> { status, data, cached }
  let loading = false, error = "", merged = false, loaded = false, lastLoad = 0;
  let menuOpen = "";        // the friend whose Remove / Block row is showing
  let publishTimer = null, published = "";
  let generation = 0;       // bumped when the account changes, so a slow load for the last one is dropped
  const draft = { name: "", invite: "" };

  const slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "").slice(0, 40);
  const shownName = () => {
    const n = (user?.name || user?.pinName || mine?.handle || "").trim();
    return user?.name ? n : n.charAt(0).toUpperCase() + n.slice(1);
  };
  const friends = () => Object.entries(mine?.friends || {}).map(([uid, f]) => ({ uid, ...f }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const isBlocked = (uid) => (mine?.blocked || []).includes(uid);
  const inviteLink = () => `${location.origin}/?add=${mine.handle}`;
  // A name typed in, or an invite link pasted in.
  function parseInvite(text) {
    const t = String(text || "").trim();
    const m = t.match(/[?&]add=([^&#\s]+)/);
    return slug(m ? decodeURIComponent(m[1]) : t);
  }

  /* ───────── Loading ───────── */
  async function onAuth(next) {
    const same = next && user && next.uid === user.uid;
    user = next;
    if (same) { render(); return; }
    generation++; loading = false;
    mine = null; requests = []; cards.clear(); error = ""; loaded = false; merged = false; published = ""; menuOpen = "";
    clearTimeout(publishTimer);
    badge();
    render();
    if (user) await load();
  }

  async function load() {
    if (!user || loading || !api()) return;
    const gen = generation;
    loading = true; error = "";
    render(true);
    try {
      const data = await api().readMine();
      if (gen !== generation) return;
      mine = data;
      if (!mine.handle) await claimDefault();
      await refresh();
      if (gen !== generation) return;
      loaded = true; lastLoad = Date.now();
    } catch (e) {
      if (gen === generation) error = e.message || "Couldn't load friends";
    } finally {
      if (gen === generation) loading = false;
    }
    if (gen !== generation) return;
    badge();
    render(true);
    maybeAddPending();
    schedulePublish(500);
  }

  async function claim(name, shown) {
    await api().claimHandle(name, String(shown || name).slice(0, 40));
    mine = { ...(mine || {}), handle: name };
    published = "";
  }
  // The name the account was made with, if nobody has it; otherwise the Friends view asks for one.
  async function claimDefault() {
    const name = user.pinName || slug(user.name);
    if (name.length < (user.pinName ? 1 : 2)) return;
    try { await claim(name, shownName()); }
    catch (e) { if (e.message !== "taken") throw e; }
  }

  async function refresh() {
    if (!user || !mine?.handle) return;
    const gen = generation;
    await takeRequests().catch((e) => console.warn("[friends] invitations:", e.message));   // needs the server; cards don't
    if (gen !== generation) return;
    await Promise.all(friends().map(async (f) => {
      const card = await api().readCard(f.uid);
      if (gen !== generation) return;
      if (card.status === "denied" || card.status === "missing") {
        const held = await api().lookupHandle(f.handle).catch(() => undefined);
        if (held === null || (held && held.uid !== f.uid)) { await drop(f.uid); return; }   // that account was deleted
      }
      cards.set(f.uid, card);
      if (card.status === "ok" && !f.seen) {
        mine.friends[f.uid] = { ...mine.friends[f.uid], seen: true };
        await api().setFriend(f.uid, mine.friends[f.uid]).catch(() => {});
      }
    }));
  }

  async function takeRequests() {
    const me = user.uid, gen = generation;
    const keep = [];
    for (const r of await api().listRequests()) {
      if (isBlocked(r.from)) { await api().deleteRequest(me, r.from).catch(() => {}); continue; }
      const held = await api().lookupHandle(slug(r.handle)).catch(() => undefined);
      if (held === undefined) continue;                                          // couldn't check just now
      if (!held || held.uid !== r.from) { await api().deleteRequest(me, r.from).catch(() => {}); continue; }
      if (mine.friends?.[r.from]) {                                              // you invited each other: nothing to ask
        await api().addViewer(r.from);
        await api().deleteRequest(me, r.from);
        continue;
      }
      keep.push({ from: r.from, handle: r.handle, name: held.name || r.handle, at: r.at });
    }
    if (gen === generation) requests = keep.sort((a, b) => (a.at || 0) - (b.at || 0));
  }

  // Coming back to the app, or to this view, picks up what friends did since.
  function catchUp(minAge = 15000) {
    if (!user || !loaded || loading || Date.now() - lastLoad < minAge) return;
    lastLoad = Date.now();
    refresh().then(() => { badge(); render(true); }).catch(() => {});
  }

  /* ───────── Actions ───────── */
  async function drop(uid) {
    await api().removeViewer(uid);                       // first: they stop seeing you
    await api().unsetFriend(uid);
    await api().deleteRequest(uid, user.uid).catch(() => {});
    if (mine.friends) delete mine.friends[uid];
    cards.delete(uid);
  }

  async function invite(text) {
    const name = parseInvite(text);
    if (!name) throw new Error("Type their name or paste their link");
    if (name === mine.handle) throw new Error("That's you");
    const who = await api().lookupHandle(name);
    if (!who) throw new Error(`No one is called “${name}” yet`);
    if (who.uid === user.uid) throw new Error("That's you");
    const theirName = who.name || name;
    if (mine.friends?.[who.uid]) {
      if (cards.get(who.uid)?.status === "ok") throw new Error(`${theirName} is already a friend`);
      await api().addViewer(who.uid);
      await api().sendRequest(who.uid, mine.handle).catch(() => { throw new Error(`Couldn't invite ${theirName}`); });
      draft.invite = "";
      toast(`Invite sent to ${theirName}`);
      render();
      return;
    }
    if (requests.some((r) => r.from === who.uid)) return accept(who.uid);
    if (isBlocked(who.uid)) await unblock(who.uid);
    const info = { handle: name, name: theirName, at: Date.now() };
    await api().setFriend(who.uid, info);
    await api().addViewer(who.uid);
    try { await api().sendRequest(who.uid, mine.handle); }
    catch (e) { await drop(who.uid).catch(() => {}); throw new Error(`Couldn't invite ${theirName}`); }
    mine.friends = { ...(mine.friends || {}), [who.uid]: info };
    draft.invite = "";
    toast(`Invite sent to ${theirName}`);
    await publish();                                     // their first look shows today's figures
    await refresh();
    render();
  }

  async function accept(uid) {
    const r = requests.find((x) => x.from === uid);
    if (!r) return;
    const info = { handle: r.handle, name: r.name, at: Date.now() };
    await api().setFriend(uid, info);
    await api().addViewer(uid);
    await api().deleteRequest(user.uid, uid);
    mine.friends = { ...(mine.friends || {}), [uid]: info };
    requests = requests.filter((x) => x.from !== uid);
    badge();
    toast(`You and ${r.name} can see each other`);
    await publish();
    await refresh();
    render();
  }

  async function decline(uid) {
    await api().deleteRequest(user.uid, uid);
    requests = requests.filter((x) => x.from !== uid);
    badge();
    render();
  }

  async function block(uid) {
    const name = mine.friends?.[uid]?.name || requests.find((r) => r.from === uid)?.name || "";
    if (mine.friends?.[uid]) await drop(uid);
    await api().deleteRequest(user.uid, uid).catch(() => {});
    await api().block(uid, name);
    mine.blocked = [...(mine.blocked || []), uid];
    mine.blockedNames = { ...(mine.blockedNames || {}), [uid]: name };
    requests = requests.filter((x) => x.from !== uid);
    badge();
    render();
  }

  async function unblock(uid) {
    await api().unblock(uid);
    mine.blocked = (mine.blocked || []).filter((x) => x !== uid);
    if (mine.blockedNames) delete mine.blockedNames[uid];
    render();
  }

  async function shareLink() {
    const url = inviteLink();
    if (navigator.share) {
      try { await navigator.share({ title: "Sets & Steps", text: "Add me on Sets & Steps", url }); return; }
      catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); toast("Invite link copied"); }
    catch { prompt("Your invite link", url); }
  }

  // Each switch is remembered with the rest of the settings. Everything is on until turned off.
  function toggle(key) {
    const s = window.__getState();
    const share = (s.settings.share ||= {});
    if (key === "steps" || key === "workouts") share[key] = share[key] === false;
    else {
      const id = key.replace(/^goal:/, "");
      share.goals ||= {};
      share.goals[id] = share.goals[id] === false;
    }
    saveState();
    render();
    schedulePublish(800);
  }

  /* ───────── Sharing out ───────── */
  function schedulePublish(ms = 4000) {
    if (!user || !mine?.handle) return;
    clearTimeout(publishTimer);
    publishTimer = setTimeout(publish, ms);
  }
  // Only once the cloud copy of the state has been merged in, so a new phone never shares an empty one.
  async function publish() {
    clearTimeout(publishTimer);
    if (!user || !mine?.handle || !merged || !friends().length || !window.sharedProgress) return;
    const data = window.sharedProgress();
    const key = JSON.stringify([shownName(), data]);
    if (key === published) return;
    try {
      await api().updateCard({ ...data, name: shownName(), handle: mine.handle, updatedAt: Date.now() });
      published = key;
    } catch (e) { console.warn("[friends] publish:", e.message); }
  }
  function ready() { merged = true; schedulePublish(1500); }

  /* ───────── Invite links ───────── */
  function capturePending() {
    const u = new URL(location.href);
    const add = u.searchParams.get("add");
    if (!add) return;
    if (slug(add)) localStorage.setItem(PENDING_KEY, slug(add));
    u.searchParams.delete("add");
    history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  }
  async function maybeAddPending() {
    const name = localStorage.getItem(PENDING_KEY);
    if (!name || !user || !mine?.handle) return;
    let who = null;
    try { who = await api().lookupHandle(name); } catch { return; }   // no connection: ask again next time
    localStorage.removeItem(PENDING_KEY);
    if (name === mine.handle) return;
    window.openFriends?.();
    if (!who || who.uid === user.uid) { toast("That invite link no longer works"); return; }
    if (mine.friends?.[who.uid]) return;
    if (!confirm(`Add ${who.name || name}? You'll see each other's steps, workouts and goals.`)) return;
    await invite(name).catch((e) => toast(e.message));
  }

  /* ───────── Drawing ───────── */
  const host = () => document.getElementById("friends-view");
  const showing = () => !!document.querySelector("#view-goals.active") && !document.getElementById("gseg-friends")?.classList.contains("hidden");
  const esc = (s) => escapeHtml(s ?? "");
  const num = (n) => fmt(Number(n) || 0, 2);

  function badge() {
    const on = requests.length > 0;
    document.querySelectorAll('.nav-btn[data-view="goals"], #goals-seg [data-gseg="friends"]').forEach((b) => b.classList.toggle("dot", on));
  }

  function progressHTML(card) {
    const d = card.data || {};
    const today = todayISO(), fresh = d.asOf === today, thisWeek = !!d.asOf && d.asOf >= weekStartOf(today);
    const tile = (label, value, sub) => `<div class="d-tile"><span>${label}</span><strong>${value}</strong><em>${sub}</em></div>`;
    const tiles = [
      d.steps ? tile("Steps today", fresh ? num(d.steps.today) : "—", `of ${num(d.steps.goal)}`) : "",
      d.steps ? tile("Step streak", num(d.steps.streak), Number(d.steps.streak) === 1 ? "day" : "days") : "",
      d.workouts ? tile("Workouts", thisWeek ? num(d.workouts.week) : "0", `of ${num(d.workouts.goal)} this week`) : "",
    ].join("");
    const goals = (Array.isArray(d.goals) ? d.goals : []).map((g, i) => {
      const target = Number(g.target) || 0, done = Number(g.done) || 0;
      const part = target > 0 ? Math.min(1, done / target) : 0;
      const reached = target > 0 && done >= target;
      const title = g.kind === "steps" ? `${num(target)} steps` : esc(g.name);
      const end = /^\d{4}-\d{2}-\d{2}$/.test(g.end || "") ? g.end : "";
      const sub = [`${num(done)} of ${num(target)}`, fresh && Number(g.today) > 0 ? `+${num(g.today)} today` : "",
        end ? `${end < today ? "ended" : "by"} ${longDate(end)}` : ""].filter(Boolean).map((t) => `<b>${t}</b>`).join(" · ");
      const copy = window.canCopySharedGoal?.(g) ? `<button type="button" class="gl-link" data-fr="copy" data-goal="${i}">Add to my goals</button>` : "";
      return `<div class="fr-goal"><div class="fr-goal-top"><span>${title}</span><strong class="${reached ? "good" : ""}">${Math.floor(part * 100 + 1e-9)}%</strong></div>
        <div class="wk-bar${reached ? " good" : ""}"><i style="width:${(part * 100).toFixed(1)}%"></i></div>
        <div class="fr-goal-sub"><span>${sub}</span>${copy}</div></div>`;
    }).join("");
    const seen = d.updatedAt ? `<div class="fr-seen">Updated ${esc(relativeTime(d.updatedAt).toLowerCase())}</div>` : "";
    if (!tiles && !goals) return `<div class="muted small fr-note">Nothing shared yet</div>${seen}`;
    return `${tiles ? `<div class="d-tiles">${tiles}</div>` : ""}${goals ? `<div class="fr-goals">${goals}</div>` : ""}${seen}`;
  }

  function friendHTML(f) {
    const card = cards.get(f.uid);
    const body = !card ? `<div class="muted small fr-note">Loading…</div>`
      : card.status === "ok" ? progressHTML(card)
      : card.status === "offline" ? `<div class="muted small fr-note">No connection</div>`
      : f.seen ? `<div class="muted small fr-note">Not sharing with you now</div>`
      : `<div class="muted small fr-note">Waiting for them to accept</div>`;
    const menu = menuOpen === f.uid ? `<div class="fr-menu">
        <button type="button" class="gl-link" data-fr="remove">Remove</button>
        <button type="button" class="gl-link" data-fr="block">Block</button>
        <a class="gl-link" href="mailto:${SUPPORT}?subject=${encodeURIComponent(`Sets & Steps: report ${f.handle}`)}">Report</a>
      </div>` : "";
    return `<div class="card fr-card" data-friend="${esc(f.uid)}"><div class="lg-head"><strong>${esc(f.name)}</strong>
      <button type="button" class="fr-more" data-fr="menu" aria-label="Options for ${esc(f.name)}" aria-expanded="${menuOpen === f.uid}">•••</button></div>${menu}${body}</div>`;
  }

  function requestHTML(r) {
    return `<div class="card fr-req" data-friend="${esc(r.from)}"><div class="lg-head"><strong>${esc(r.name)}</strong><span>wants to share with you</span></div>
      <div class="row actions"><button type="button" class="btn btn-primary" data-fr="accept">Accept</button><button type="button" class="btn btn-secondary" data-fr="decline">Decline</button></div>
      <div class="fr-req-foot"><button type="button" class="gl-link dim" data-fr="block">Block</button></div></div>`;
  }

  function inviteHTML() {
    return `<div class="card"><div class="lg-head"><strong>Invite a friend</strong><span>You're ${esc(mine.handle)}</span></div>
      <button type="button" class="btn btn-primary fr-wide" data-fr="share">Send invite link</button>
      <div class="gl-add"><input type="text" data-fr-input="invite" value="${esc(draft.invite)}" placeholder="Their name or link" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send">
      <button type="button" class="btn btn-secondary" data-fr="add">Add</button></div></div>`;
  }

  function sharingHTML() {
    const share = window.__getState().settings.share || {};
    const row = (label, key, on) => `<div class="fr-row"><span>${label}</span><button type="button" class="tg${on ? " on" : ""}" role="switch" aria-checked="${on}" aria-label="Share ${label}" data-fr="toggle" data-key="${key}"></button></div>`;
    const plan = window.__getState().settings.stepLongGoal;
    const goals = [
      ...(plan ? [row(`${num(plan.target)}-step goal`, "goal:steps", share.goals?.steps !== false)] : []),
      ...activeGoals().map((g) => row(esc(g.name), `goal:${esc(g.id)}`, share.goals?.[g.id] !== false)),
    ].join("");
    return `<div class="card"><div class="lg-head"><strong>What friends see</strong></div>
      ${row("Steps", "steps", share.steps !== false)}${row("Workouts this week", "workouts", share.workouts !== false)}${goals}</div>`;
  }

  function blockedHTML() {
    const list = mine.blocked || [];
    if (!list.length) return "";
    return `<div class="card"><div class="lg-head"><strong>Blocked</strong></div>${list.map((uid) =>
      `<div class="fr-row" data-friend="${esc(uid)}"><span>${esc(mine.blockedNames?.[uid] || "Someone")}</span><button type="button" class="gl-link" data-fr="unblock">Unblock</button></div>`).join("")}</div>`;
  }

  // `auto` is a refresh nobody asked for: it never redraws under someone's typing.
  function render(auto = false) {
    const el = host();
    if (!el || !showing()) return;
    if (auto && el.contains(document.activeElement) && document.activeElement.matches("input")) return;
    let html;
    if (!user) html = `<div class="card"><button type="button" class="btn btn-primary fr-wide" data-fr="signin">Sign in to add friends</button></div>`;
    else if (!mine) html = `<div class="card"><div class="muted">${error ? esc(error) : "Loading…"}</div>${error ? `<button type="button" class="btn btn-secondary fr-wide" data-fr="retry">Try again</button>` : ""}</div>`;
    else if (!mine.handle) html = `<div class="card"><div class="lg-head"><strong>Your name for friends</strong></div>
        <div class="gl-add"><input type="text" data-fr-input="name" value="${esc(draft.name)}" maxlength="30" placeholder="Name" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done">
        <button type="button" class="btn btn-primary" data-fr="claim">Save</button></div></div>`;
    else {
      const list = friends();
      html = requests.map(requestHTML).join("") + list.map(friendHTML).join("")
        + inviteHTML() + sharingHTML() + blockedHTML();
    }
    el.innerHTML = `<div class="fr-stack">${html}</div>`;
    badge();
  }

  function open() {
    render();
    if (!user) return;
    if (!loaded && !loading) load(); else catchUp();
  }

  function bind() {
    const el = host();
    if (!el) return;
    el.addEventListener("input", (e) => {
      const f = e.target.closest("[data-fr-input]");
      if (f) draft[f.dataset.frInput] = f.value;
    });
    el.addEventListener("keydown", (e) => {
      const f = e.target.closest("[data-fr-input]");
      if (!f || e.key !== "Enter") return;
      e.preventDefault();
      el.querySelector(`[data-fr="${f.dataset.frInput === "name" ? "claim" : "add"}"]`)?.click();
    });
    el.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-fr]");
      if (!b) return;
      const act = b.dataset.fr, uid = b.closest("[data-friend]")?.dataset.friend || "";
      const run = async (fn) => {
        b.disabled = true;
        try { await fn(); }
        catch (err) { toast(err.message === "taken" ? "That name is taken" : err.message || "That didn't work"); }
        finally { b.disabled = false; }
      };
      if (act === "signin") window.Account?.open("signin");
      else if (act === "retry") load();
      else if (act === "claim") {
        const name = slug(draft.name);
        if (name.length < 2) { toast("Use at least two letters"); return; }
        run(async () => { await claim(name, draft.name.trim()); await refresh(); draft.name = ""; render(); maybeAddPending(); });
      }
      else if (act === "share") run(shareLink);
      else if (act === "add") run(() => invite(draft.invite));
      else if (act === "accept") run(() => accept(uid));
      else if (act === "decline") run(() => decline(uid));
      else if (act === "menu") { menuOpen = menuOpen === uid ? "" : uid; render(); }
      else if (act === "remove") { const n = mine.friends?.[uid]?.name; if (confirm(`Remove ${n}?`)) run(async () => { await drop(uid); render(); }); }
      else if (act === "block") {
        const n = mine.friends?.[uid]?.name || requests.find((r) => r.from === uid)?.name || "this person";
        if (confirm(`Block ${n}? They can't invite you again.`)) run(() => block(uid));
      }
      else if (act === "unblock") run(() => unblock(uid));
      else if (act === "toggle") toggle(b.dataset.key);
      else if (act === "copy") {
        const goal = cards.get(uid)?.data?.goals?.[Number(b.dataset.goal)];
        if (goal && window.copySharedGoal?.(goal)) { toast("Added to your goals"); render(); }
      }
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    catchUp(60000);
    schedulePublish(2500);
  });

  capturePending();
  bind();
  window.Friends = { onAuth, ready, open, render, schedulePublish, pendingName: () => localStorage.getItem(PENDING_KEY) || "" };
})();
