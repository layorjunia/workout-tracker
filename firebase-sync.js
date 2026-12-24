// Firebase accounts, cloud sync and friend sharing — ES module SOURCE. Bundled by esbuild into
// vendor/firebase-sync.bundle.js (see `npm run build:vendor`) so the app has no
// runtime dependency on a CDN and works fully offline. Exposes window.WorkoutSync
// for app.js, account.js and friends.js (plain scripts).
//
// Storage (rules in firebase/firestore.rules):
//   /users/{uid}                 the full app state, the owner's alone
//   /users/{uid}/private/social  the owner's friend list and block list, the owner's alone
//   /handles/{name}              name -> uid, so a friend can be added by name
//   /friendCards/{uid}           what a person shares, readable by the people they added
//   /requests/{to}/from/{from}   friend invitations
//
// Sync policy:
//   • Local-first. localStorage is always written first (app.js); the cloud push
//     is debounced 2s behind it. Firestore's persistent cache queues writes made
//     while offline and flushes them on reconnect — even across app relaunches.
//   • Auth state is persisted, so an offline launch still comes up signed in.
//   • Every inbound cloud state (sign-in pull, live snapshot from another device,
//     reconnect catch-up) goes through app.js's merge (window.__onCloudMerge /
//     __onCloudUpdated) — never a blind replace — so offline edits on this
//     device and edits made elsewhere both survive.
//   • Own writes echo back through onSnapshot; they're filtered by deviceId.

import { initializeApp } from "firebase/app";
import {
  initializeAuth, signOut, onAuthStateChanged,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile,
  sendPasswordResetEmail, updatePassword, verifyBeforeUpdateEmail,
  indexedDBLocalPersistence, browserLocalPersistence,
  EmailAuthProvider, reauthenticateWithCredential, deleteUser,
} from "firebase/auth";
import {
  initializeFirestore, persistentLocalCache, persistentSingleTabManager,
  doc, collection, setDoc, getDoc, getDocFromServer, getDocsFromServer, updateDoc, deleteDoc, onSnapshot,
  serverTimestamp, arrayUnion, arrayRemove, deleteField, waitForPendingWrites, enableNetwork,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCgy28dqL2agj0_ns92a9GagW-nipVhxsQ",
  authDomain: "workout-tracker-9f206.firebaseapp.com",
  projectId: "workout-tracker-9f206",
  storageBucket: "workout-tracker-9f206.firebasestorage.app",
  messagingSenderId: "41963517206",
  appId: "1:41963517206:web:c06128f25e3d6234e10c37",
};

const app = initializeApp(firebaseConfig);
// initializeAuth WITHOUT a popupRedirectResolver. getAuth() would attach
// browserPopupRedirectResolver, which on an iPhone user-agent proactively loads
// the auth iframe from authDomain and awaits a handshake that never completes
// under Capacitor's capacitor://localhost origin — so signInWithEmailAndPassword
// hangs forever in the native app. Email and password don't need the resolver at all.
const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
});

// Persistent local cache: queued writes + cached reads survive offline periods
// and relaunches. Single-tab manager is fine (native app / one PWA tab).
let db;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentSingleTabManager() }),
    ignoreUndefinedProperties: true,
  });
} catch (e) {
  console.warn("[sync] persistent cache unavailable, using memory cache:", e?.message || e);
  db = initializeFirestore(app, { ignoreUndefinedProperties: true });
}

// Stable device ID so we can recognise our own echoes.
const DEVICE_ID_KEY = "workout-tracker:deviceId";
function getDeviceId() {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = "d-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}
const deviceId = getDeviceId();

let currentUser = null;
let pendingName = "";             // typed at sign-up; the account gets it a moment after it is created
let unsubscribeSnapshot = null;
let pushTimer = null;
let lastPushAt = 0;
let deletingAccount = false;   // set while an account is being deleted, until the next sign-in: nothing may write its document again
let pendingPush = false;       // a push is queued or in flight
let online = typeof navigator === "undefined" ? true : navigator.onLine !== false;
const PUSH_DEBOUNCE_MS = 2000;

function userDoc() { return doc(db, "users", currentUser.uid); }

function notifyStatus() {
  window.__onSyncStatus?.({ online, pendingPush, lastPushAt, signedIn: !!currentUser });
}

// ───────── Push ─────────
function scheduleCloudPush() {
  if (!currentUser || deletingAccount) return;
  pendingPush = true;
  notifyStatus();
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { pushTimer = null; doCloudPush(); }, PUSH_DEBOUNCE_MS);
}

async function doCloudPush() {
  if (!currentUser || deletingAccount) return;
  const state = window.__getState?.();
  if (!state) return;
  const payload = { state, updatedAt: serverTimestamp(), deviceId, clientTime: Date.now() };
  try {
    // setDoc resolves when the write is in the local persistent queue if we're
    // offline, and when the server acks if we're online. Either way the data
    // is safe; we report "synced" only once the server has it.
    const p = setDoc(userDoc(), payload);
    if (online) {
      await p;
      lastPushAt = Date.now();
      pendingPush = false;
      window.__onCloudPushed?.();
    } else {
      p.catch(() => {});
      // Stays pendingPush=true until the reconnect flush confirms.
    }
  } catch (e) {
    console.error("[sync] push failed:", e);
    window.__onCloudError?.(e.message || String(e));
  }
  notifyStatus();
}

// After a reconnect: wait for Firestore to flush queued writes, then confirm.
async function flushAfterReconnect() {
  if (!currentUser) return;
  try {
    await enableNetwork(db).catch(() => {});
    await waitForPendingWrites(db);
    // Make sure our latest local state is what's on the server (covers the
    // case where a queued write was lost with a killed app).
    await doCloudPush();
    // And pick up anything another device wrote while we were away.
    const snap = await getDocFromServer(userDoc()).catch(() => null);
    if (snap?.exists()) {
      const data = snap.data();
      if (data.state && data.deviceId !== deviceId) window.__onCloudUpdated?.(data.state);
    }
  } catch (e) {
    console.warn("[sync] reconnect flush:", e?.message || e);
  }
}

// ───────── Pull / subscribe ─────────
async function pullFromCloud() {
  if (!currentUser) return null;
  // Try the server; fall back to the local cache when offline.
  let snap;
  try { snap = await getDocFromServer(userDoc()); }
  catch { snap = await getDoc(userDoc()).catch(() => null); }
  if (!snap || !snap.exists()) return null;
  return snap.data();
}

function subscribeSnapshot() {
  if (unsubscribeSnapshot) unsubscribeSnapshot();
  if (!currentUser) return;
  unsubscribeSnapshot = onSnapshot(userDoc(), { includeMetadataChanges: false }, (snap) => {
    if (!snap.exists()) return;
    const data = snap.data();
    if (!data.state) return;
    if (data.deviceId === deviceId) return;          // our own echo
    if (snap.metadata.hasPendingWrites) return;       // local-only, not from the server
    window.__onCloudUpdated?.(data.state);           // app.js merges, pushes only if changed
  });
}

const accountOf = (user) => user && {
  uid: user.uid, email: user.email || "", name: user.displayName || pendingName,
  pinName: (user.email || "").endsWith(NAME_DOMAIN) ? user.email.slice(0, -NAME_DOMAIN.length) : "",
};

onAuthStateChanged(auth, async (user) => {
  currentUser = user || null;
  if (user) deletingAccount = false;
  window.__onAuthChanged?.(user ? accountOf(user) : null);
  notifyStatus();
  if (!user) {
    if (unsubscribeSnapshot) { unsubscribeSnapshot(); unsubscribeSnapshot = null; }
    return;
  }
  try {
    const remote = await pullFromCloud();
    if (!remote || !remote.state) {
      window.__onCloudMerge?.({ direction: "push", local: window.__getState?.() });
      await doCloudPush();
    } else {
      // app.js merges remote into local and pushes if the merge changed anything
      window.__onCloudMerge?.({ direction: "pull", remote: remote.state, updatedAt: remote.clientTime });
    }
    subscribeSnapshot();
  } catch (e) {
    console.error("[sync] sign-in merge failed:", e);
    window.__onCloudError?.(e.message || String(e));
  }
});

// ───────── Online / offline ─────────
window.addEventListener("online", () => { online = true; notifyStatus(); flushAfterReconnect(); });
window.addEventListener("offline", () => { online = false; notifyStatus(); });

// ───────── Accounts ─────────
// Accounts made with a name and a 4-digit PIN (the only kind before email accounts) use a
// placeholder address and a lengthened PIN as the password. They keep working.
const NAME_DOMAIN = "@workout-tracker.local";
const PIN_SUFFIX = ".wtapp2026";   // Firebase requires ≥6-char passwords; a PIN account types 4 digits
const nameSlug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
const isPin = (s) => /^\d{4}$/.test(String(s || ""));
const needOnline = (what) => { if (!online) throw new Error(`You're offline — ${what} needs a connection.`); };

function authError(e, fallback) {
  const c = e?.code || "";
  if (c === "auth/network-request-failed") return new Error("No connection — try again when you have signal");
  if (c === "auth/too-many-requests") return new Error("Too many tries. Wait a few minutes.");
  if (c === "auth/invalid-email" || c === "auth/invalid-new-email" || c === "auth/missing-email") return new Error("That email doesn't look right");
  if (c === "auth/email-already-in-use") return new Error("There's already an account for that email — sign in instead");
  if (c === "auth/weak-password") return new Error("Use a longer password");
  return new Error(fallback || "That didn't work. Try again.");
}

async function signUp({ name, email, password }) {
  needOnline("creating an account");
  const address = String(email || "").trim().toLowerCase();
  if (address.endsWith(NAME_DOMAIN)) throw new Error("That email doesn't look right");
  pendingName = String(name || "").trim().slice(0, 40);
  try {
    const cred = await createUserWithEmailAndPassword(auth, address, password);
    await updateProfile(cred.user, { displayName: pendingName }).catch(() => {});
  } catch (e) {
    pendingName = "";
    throw authError(e);
  }
}

// An email with its password, or the name and PIN an older account was made with.
async function signIn(identifier, secret) {
  needOnline("signing in");
  const id = String(identifier || "").trim().toLowerCase();
  const byName = !id.includes("@");
  if (byName && !nameSlug(id)) throw new Error("Enter your email or name");
  const address = byName ? nameSlug(id) + NAME_DOMAIN : id;
  const tries = byName
    ? [isPin(secret) ? secret + PIN_SUFFIX : secret]
    : [secret, ...(isPin(secret) ? [secret + PIN_SUFFIX] : [])];
  for (const password of tries) {
    try { await signInWithEmailAndPassword(auth, address, password); return; }
    catch (e) {
      if (!["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-login-credentials"].includes(e?.code)) throw authError(e);
    }
  }
  throw new Error(byName ? "Wrong name or PIN" : "Wrong email or password");
}

async function resetPassword(email) {
  needOnline("resetting a password");
  const address = String(email || "").trim().toLowerCase();
  if (!address.includes("@") || address.endsWith(NAME_DOMAIN)) throw new Error("Enter the email you signed up with");
  try { await sendPasswordResetEmail(auth, address); }
  catch (e) { throw authError(e, "Couldn't send the reset email"); }
}

// Proves it is really the owner before anything that can't be taken back. The secret is a password
// or, on a name account, the PIN.
async function reauth(secret) {
  const user = auth.currentUser;
  if (!user) throw new Error("You're not signed in");
  const tries = [secret, ...(isPin(secret) ? [secret + PIN_SUFFIX] : [])];
  for (const password of tries) {
    try { await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password)); return user; }
    catch (e) {
      if (!["auth/invalid-credential", "auth/wrong-password", "auth/invalid-login-credentials"].includes(e?.code)) throw authError(e);
    }
  }
  throw new Error(user.email?.endsWith(NAME_DOMAIN) ? "Wrong PIN" : "Wrong password");
}

// A name account moves to an email and password. The address changes once the link in the email
// is tapped; until then the name works with the new password.
async function addEmailLogin({ secret, email, password }) {
  needOnline("adding an email");
  const address = String(email || "").trim().toLowerCase();
  if (!address.includes("@") || address.endsWith(NAME_DOMAIN)) throw new Error("Enter your email");
  if (String(password || "").length < 8) throw new Error("Use at least 8 characters");
  const user = await reauth(secret);
  try {
    await updatePassword(user, password);
    await verifyBeforeUpdateEmail(user, address);
  } catch (e) { throw authError(e); }
}

async function signOutOfApp() {
  await signOut(auth);
  pendingName = "";
  if (unsubscribeSnapshot) { unsubscribeSnapshot(); unsubscribeSnapshot = null; }
}

// Apple requires an in-app way to delete an account. Confirm the password or PIN again (Firebase only
// deletes an account after a recent sign-in), remove everything stored for it, then the account itself.
async function deleteAccount(secret) {
  needOnline("deleting your account");
  const user = await reauth(secret);
  // From here nothing may write the documents again: a queued push would bring them back.
  deletingAccount = true;
  if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; }
  pendingPush = false;
  if (unsubscribeSnapshot) { unsubscribeSnapshot(); unsubscribeSnapshot = null; }
  const me = user.uid;
  try {
    const mine = await getDocFromServer(socialRef(me));
    const social = mine.exists() ? mine.data() : {};
    for (const friend of Object.keys(social.friends || {})) await deleteDoc(requestRef(friend, me)).catch(() => {});
    const incoming = await getDocsFromServer(collection(db, "requests", me, "from")).catch(() => null);
    for (const r of incoming?.docs || []) await deleteDoc(r.ref).catch(() => {});
    await deleteDoc(cardRef(me));
    if (social.handle) await deleteDoc(handleRef(social.handle)).catch(() => {});
    await deleteDoc(socialRef(me));
    await deleteDoc(doc(db, "users", me));
    await deleteUser(user);
    pendingName = "";
  } catch (e) {
    console.error("[sync] delete account failed:", e);
    deletingAccount = false;
    subscribeSnapshot();
    notifyStatus();
    if (e.code === "auth/network-request-failed" || e.code === "unavailable") throw new Error("No connection — try again when you have signal");
    throw new Error("Couldn't delete the account. Try again in a moment.");
  }
}

// ───────── Friends storage ─────────
const socialRef = (uid) => doc(db, "users", uid, "private", "social");
const handleRef = (name) => doc(db, "handles", name);
const cardRef = (uid) => doc(db, "friendCards", uid);
const requestRef = (to, from) => doc(db, "requests", to, "from", from);

// Friend actions wait for the server, so they can't be queued offline, and they never hang. The call is
// only made once it can go out: a write started offline would be sent later without anyone asking.
async function toServer(call) {
  needOnline("that");
  if (deletingAccount) throw new Error("Account is being deleted");
  return Promise.race([call(), new Promise((_, rej) => setTimeout(() => rej(new Error("No connection — try again when you have signal")), 15000))]);
}
const me = () => { if (!currentUser) throw new Error("You're not signed in"); return currentUser.uid; };
// Server first, so a change made on another phone is seen; the cache when offline.
async function readDoc(ref) {
  try { const s = await getDocFromServer(ref); return { ok: true, data: s.exists() ? s.data() : null }; }
  catch (e) {
    if (e.code === "permission-denied") return { ok: false, denied: true };
    const s = await getDoc(ref).catch(() => null);
    return s?.exists() ? { ok: true, data: s.data(), cached: true } : { ok: false, offline: true };
  }
}

const social = {
  async readMine() {
    const r = await readDoc(socialRef(me()));
    if (!r.ok) throw new Error(r.denied ? "Couldn't load friends" : "No connection — try again when you have signal");
    return r.data || {};
  },
  async saveMine(patch) { await toServer(() => setDoc(socialRef(me()), patch, { merge: true })); },
  async lookupHandle(name) {
    const r = await readDoc(handleRef(name));
    if (!r.ok) throw new Error("No connection — try again when you have signal");
    return r.data;
  },
  // A name never changes hands: taken names are refused here and by the rules.
  async claimHandle(name, displayName) {
    const uid = me();
    needOnline("that");
    const held = await social.lookupHandle(name);
    if (held && held.uid !== uid) throw new Error("taken");
    if (!held) {
      try { await toServer(() => setDoc(handleRef(name), { uid, name: displayName })); }
      catch (e) { if (e.code === "permission-denied") throw new Error("taken"); throw e; }
    }
    await social.saveMine({ handle: name });
    const card = await readDoc(cardRef(uid));
    if (!card.ok) throw new Error("No connection — try again when you have signal");
    if (!card.data) await toServer(() => setDoc(cardRef(uid), { name: displayName, handle: name, viewers: [], updatedAt: Date.now() }));
    else await toServer(() => updateDoc(cardRef(uid), { name: displayName, handle: name }));
  },
  async updateCard(fields) { await toServer(() => updateDoc(cardRef(me()), fields)); },
  async readCard(uid) {
    const r = await readDoc(cardRef(uid));
    return r.ok ? { status: r.data ? "ok" : "missing", data: r.data, cached: !!r.cached } : { status: r.denied ? "denied" : "offline" };
  },
  async addViewer(uid) { await toServer(() => updateDoc(cardRef(me()), { viewers: arrayUnion(uid) })); },
  async removeViewer(uid) { await toServer(() => updateDoc(cardRef(me()), { viewers: arrayRemove(uid) })); },
  async setFriend(uid, info) { await toServer(() => setDoc(socialRef(me()), { friends: { [uid]: info } }, { merge: true })); },
  async unsetFriend(uid) { await toServer(() => updateDoc(socialRef(me()), { [`friends.${uid}`]: deleteField() })); },
  async block(uid, name) { await social.saveMine({ blocked: arrayUnion(uid), blockedNames: { [uid]: name } }); },
  async unblock(uid) { await toServer(() => updateDoc(socialRef(me()), { blocked: arrayRemove(uid), [`blockedNames.${uid}`]: deleteField() })); },
  async sendRequest(to, handle) { await toServer(() => setDoc(requestRef(to, me()), { handle, at: Date.now() })); },
  async listRequests() {
    const snap = await toServer(() => getDocsFromServer(collection(db, "requests", me(), "from")));
    return snap.docs.map((d) => ({ from: d.id, ...d.data() }));
  },
  async deleteRequest(to, from) { await toServer(() => deleteDoc(requestRef(to, from))); },
};

window.WorkoutSync = {
  signUp,
  signIn,
  resetPassword,
  addEmailLogin,
  signOut: signOutOfApp,
  deleteAccount,
  social,
  scheduleCloudPush,
  forcePush: doCloudPush,
  flushAfterReconnect,
  isReady: true,
  isOnline: () => online,
  hasPendingPush: () => pendingPush,
  getLastPushAt: () => lastPushAt,
  getDeviceId: () => deviceId,
};

window.__onSyncReady?.();
notifyStatus();
