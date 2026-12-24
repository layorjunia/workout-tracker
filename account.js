// The account screen: create an account, sign in, reset a password, and move a name + PIN account to
// an email. It opens by itself the first time the app runs with nothing on it; after that, from
// Settings or Friends. The account calls live in firebase-sync.js (window.WorkoutSync).
(function () {
  "use strict";
  const WELCOMED_KEY = "workout-tracker:welcomed";
  const $id = (id) => document.getElementById(id);
  let mode = "create";      // "create", "signin" or "reset"
  let busy = false;

  const within = (p, ms = 30000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("Timed out — check your connection and try again")), ms))]);
  const api = () => {
    if (!window.WorkoutSync?.signIn) throw new Error("Still starting up — try again in a moment");
    return window.WorkoutSync;
  };

  function draw() {
    const create = mode === "create", reset = mode === "reset";
    $id("acct-seg").classList.toggle("hidden", reset);
    $id("acct-seg").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.acct === mode));
    $id("acct-name-row").classList.toggle("hidden", !create);
    $id("acct-pass-row").classList.toggle("hidden", reset);
    $id("acct-email-label").textContent = mode === "signin" ? "Email or name" : "Email";
    $id("acct-pass-label").textContent = mode === "signin" ? "Password or PIN" : "Password";
    $id("acct-email").autocomplete = mode === "signin" ? "username" : "email";
    $id("acct-pass").autocomplete = create ? "new-password" : "current-password";
    $id("acct-pass").placeholder = create ? "At least 8 characters" : "";
    $id("acct-submit").textContent = create ? "Create account" : reset ? "Send reset link" : "Sign in";
    $id("acct-forgot").classList.toggle("hidden", mode !== "signin");
    $id("acct-back").classList.toggle("hidden", !reset);
    const invited = window.Friends?.pendingName?.();
    $id("acct-invite").classList.toggle("hidden", !invited || reset);
    $id("acct-invite").textContent = invited ? `${invited.charAt(0).toUpperCase()}${invited.slice(1)} invited you` : "";
    say("");
  }
  const say = (msg, good = false) => { const el = $id("acct-error"); el.textContent = msg; el.classList.toggle("good", good); };

  function open(next) {
    mode = next || "create";
    draw();
    $id("account-sheet").classList.remove("hidden");
    document.documentElement.classList.add("sheet-open");
  }
  function close() {
    $id("account-sheet").classList.add("hidden");
    document.documentElement.classList.remove("sheet-open");
    $id("acct-pass").value = "";
  }

  // Called with the account, or null, whenever sign-in state is known or changes.
  function onAuth(user) {
    if (user) { localStorage.setItem(WELCOMED_KEY, "1"); close(); return; }
    const invited = !!window.Friends?.pendingName?.();
    if (invited || (!localStorage.getItem(WELCOMED_KEY) && window.isPristineState?.())) open("create");
  }

  async function submit() {
    if (busy) return;
    const name = $id("acct-name").value.trim(), id = $id("acct-email").value.trim(), pass = $id("acct-pass").value;
    say("");
    if (mode === "create") {
      if (name.replace(/[^\p{L}\p{N}]+/gu, "").length < 2) return say("Enter your name");
      if (!/^\S+@\S+\.\S+$/.test(id)) return say("Enter your email");
      if (pass.length < 8) return say("Use at least 8 characters");
    } else if (!id) return say(mode === "reset" ? "Enter your email" : "Enter your email or name");
    else if (mode === "signin" && !pass) return say("Enter your password or PIN");
    const button = $id("acct-submit");
    busy = true;
    button.disabled = true;
    const label = button.textContent;
    button.textContent = mode === "reset" ? "Sending…" : mode === "create" ? "Creating…" : "Signing in…";
    try {
      if (mode === "create") await within(api().signUp({ name, email: id, password: pass }));
      else if (mode === "signin") await within(api().signIn(id, pass));
      else {
        await within(api().resetPassword(id));
        say("If there's an account for that email, a reset link is on its way.", true);
        return;
      }
      window.WorkoutNativeHealth?.start?.();      // iPhone: the Health permission sheet on the first run
    } catch (e) {
      say(e.message || String(e));
    } finally {
      busy = false;
      button.disabled = false;
      button.textContent = label;
    }
  }

  /* ───────── A name + PIN account gets an email and password ───────── */
  function addEmailPanel(show) {
    $id("add-email-panel").classList.toggle("hidden", !show);
    $id("btn-add-email").classList.toggle("hidden", show);
    if (!show) for (const id of ["add-email", "add-email-pass", "add-email-pin"]) $id(id).value = "";
    $id("add-email-error").textContent = "";
  }
  async function addEmail() {
    const out = $id("add-email-error"), button = $id("btn-add-email-save");
    out.textContent = "";
    out.classList.remove("good");
    button.disabled = true;
    try {
      await within(api().addEmailLogin({ secret: $id("add-email-pin").value, email: $id("add-email").value, password: $id("add-email-pass").value }));
      const address = $id("add-email").value.trim().toLowerCase();
      addEmailPanel(false);
      alert(`Check ${address} and tap the link. After that, sign in with that email and your new password.`);
    } catch (e) {
      out.textContent = e.message || String(e);
    } finally {
      button.disabled = false;
    }
  }

  function bind() {
    $id("acct-seg").addEventListener("click", (e) => { const b = e.target.closest("[data-acct]"); if (b) { mode = b.dataset.acct; draw(); } });
    $id("acct-form").addEventListener("submit", (e) => { e.preventDefault(); submit(); });
    $id("acct-forgot").addEventListener("click", () => { mode = "reset"; draw(); });
    $id("acct-back").addEventListener("click", () => { mode = "signin"; draw(); });
    $id("acct-skip").addEventListener("click", () => { localStorage.setItem(WELCOMED_KEY, "1"); close(); window.WorkoutNativeHealth?.start?.(); });
    $id("btn-account-open").addEventListener("click", () => open("signin"));
    $id("btn-add-email").addEventListener("click", () => { addEmailPanel(true); $id("add-email").focus(); });
    $id("btn-add-email-cancel").addEventListener("click", () => addEmailPanel(false));
    $id("btn-add-email-save").addEventListener("click", addEmail);
    $id("btn-password").addEventListener("click", async () => {
      const email = window.accountEmail?.();
      if (!email || !confirm(`Send a password reset link to ${email}?`)) return;
      try { await within(api().resetPassword(email)); toast("Reset link sent"); }
      catch (e) { toast(e.message); }
    });
  }

  bind();
  window.Account = { open, close, onAuth };
})();
