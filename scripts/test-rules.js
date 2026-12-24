// Runs test cases against firebase/firestore.rules with Firebase's Rules API. Nothing is deployed and
// no data is touched. Uses the firebase CLI's own sign-in. `node scripts/test-rules.js`
const FT = "/opt/homebrew/lib/node_modules/firebase-tools";
const auth = require(FT + "/lib/auth"), { Client } = require(FT + "/lib/apiv2"), fs = require("fs"), path = require("path");
const PROJECT = "workout-tracker-9f206";
const src = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
const D = "/databases/(default)/documents";

const user = (uid, email) => ({ uid, token: { email } });
const ALEX = user("j", "alex@workout-tracker.local");         // a name + PIN account
const SAM = user("s", "sam@example.com");                     // an email account
const KIM = user("k", "kim@example.com");
const mockGet = (p, data) => ({ function: "get", args: [{ exactValue: D + p }], result: { value: { data } } });
const mockExists = (p, yes) => ({ function: "exists", args: [{ exactValue: D + p }], result: { value: yes } });

const T = (expect, what, who, method, p, { write, before, mocks } = {}) => ({
  what, expect,
  tc: {
    expectation: expect,
    request: { ...(who ? { auth: who } : {}), path: D + p, method, ...(write ? { resource: { data: write } } : {}) },
    ...(before ? { resource: { data: before } } : {}),
    ...(mocks ? { functionMocks: mocks } : {}),
  },
});
const invite = (blocked, social = true) => [mockGet("/handles/sam", { uid: "s" }), mockExists("/users/k/private/social", social), mockGet("/users/k/private/social", { blocked })];

const cases = [
  T("ALLOW", "owner reads own data", SAM, "get", "/users/s", { before: { state: {} } }),
  T("ALLOW", "owner writes own data", SAM, "update", "/users/s", { write: { state: {} }, before: { state: {} } }),
  T("DENY", "another account reads your data", KIM, "get", "/users/s", { before: { state: {} } }),
  T("DENY", "another account writes your data", KIM, "update", "/users/s", { write: { state: {} }, before: { state: {} } }),
  T("DENY", "signed out reads data", null, "get", "/users/s", { before: { state: {} } }),
  T("ALLOW", "owner reads own friend list", SAM, "get", "/users/s/private/social", { before: {} }),
  T("DENY", "another account reads your friend list", KIM, "get", "/users/s/private/social", { before: {} }),

  T("ALLOW", "signed in looks up a name", SAM, "get", "/handles/alex", { before: { uid: "j" } }),
  T("DENY", "signed out looks up a name", null, "get", "/handles/alex", { before: { uid: "j" } }),
  T("DENY", "listing every name", SAM, "list", "/handles/alex"),
  T("ALLOW", "email account takes a name", SAM, "create", "/handles/sam", { write: { uid: "s", name: "Sam" } }),
  T("ALLOW", "name account takes its own name", ALEX, "create", "/handles/alex", { write: { uid: "j", name: "Alex" } }),
  T("DENY", "name account takes a different name", ALEX, "create", "/handles/sam", { write: { uid: "j", name: "Sam" } }),
  T("DENY", "taking a name for someone else", SAM, "create", "/handles/kim", { write: { uid: "k", name: "Kim" } }),
  T("DENY", "a name with odd characters", SAM, "create", "/handles/Sam_1", { write: { uid: "s", name: "Sam" } }),
  T("DENY", "extra fields on a name", SAM, "create", "/handles/sam", { write: { uid: "s", name: "Sam", admin: true } }),
  T("DENY", "taking over a taken name", KIM, "update", "/handles/sam", { write: { uid: "k", name: "Kim" }, before: { uid: "s", name: "Sam" } }),
  T("DENY", "deleting someone's name", KIM, "delete", "/handles/sam", { before: { uid: "s" } }),
  T("ALLOW", "deleting your own name", SAM, "delete", "/handles/sam", { before: { uid: "s" } }),

  T("ALLOW", "owner reads own card", SAM, "get", "/friendCards/s", { before: { viewers: [] } }),
  T("ALLOW", "an added friend reads your card", KIM, "get", "/friendCards/s", { before: { viewers: ["k"] } }),
  T("DENY", "someone you didn't add reads your card", KIM, "get", "/friendCards/s", { before: { viewers: ["j"] } }),
  T("DENY", "signed out reads a card", null, "get", "/friendCards/s", { before: { viewers: ["k"] } }),
  T("ALLOW", "owner changes own card", SAM, "update", "/friendCards/s", { write: { viewers: ["k"] }, before: { viewers: [] } }),
  T("DENY", "a friend changes your card", KIM, "update", "/friendCards/s", { write: { viewers: ["k", "j"] }, before: { viewers: ["k"] } }),
  T("DENY", "adding yourself to someone's card", KIM, "update", "/friendCards/s", { write: { viewers: ["k"] }, before: { viewers: [] } }),
  T("DENY", "a friend deletes your card", KIM, "delete", "/friendCards/s", { before: { viewers: ["k"] } }),

  T("ALLOW", "sending an invite", SAM, "create", "/requests/k/from/s", { write: { handle: "sam", at: 1 }, mocks: invite([]) }),
  T("ALLOW", "inviting someone with no lists yet", SAM, "create", "/requests/k/from/s", { write: { handle: "sam", at: 1 }, mocks: invite([], false) }),
  T("DENY", "inviting someone who blocked you", SAM, "create", "/requests/k/from/s", { write: { handle: "sam", at: 1 }, mocks: invite(["s"]) }),
  T("DENY", "inviting under someone else's name", SAM, "create", "/requests/k/from/s", { write: { handle: "alex", at: 1 }, mocks: [mockGet("/handles/alex", { uid: "j" }), mockExists("/users/k/private/social", false)] }),
  T("DENY", "inviting as someone else", ALEX, "create", "/requests/k/from/s", { write: { handle: "sam", at: 1 }, mocks: invite([]) }),
  T("DENY", "extra fields on an invite", SAM, "create", "/requests/k/from/s", { write: { handle: "sam", at: 1, note: "x" }, mocks: invite([]) }),
  T("ALLOW", "reading an invite sent to you", KIM, "get", "/requests/k/from/s", { before: { handle: "sam" } }),
  T("ALLOW", "listing invites sent to you", KIM, "list", "/requests/k/from/s"),
  T("DENY", "listing invites sent to someone else", SAM, "list", "/requests/k/from/s"),
  T("ALLOW", "turning down an invite", KIM, "delete", "/requests/k/from/s", { before: { handle: "sam" } }),
  T("ALLOW", "taking back your invite", SAM, "delete", "/requests/k/from/s", { before: { handle: "sam" } }),
  T("DENY", "someone else removes an invite", ALEX, "delete", "/requests/k/from/s", { before: { handle: "sam" } }),

  T("DENY", "anything not listed", SAM, "get", "/other/thing", { before: {} }),
];

(async () => {
  auth.setActiveAccount({}, auth.getGlobalDefaultAccount());
  const api = new Client({ urlPrefix: "https://firebaserules.googleapis.com", apiVersion: "v1" });
  const res = (await api.post(`/projects/${PROJECT}:test`, {
    source: { files: [{ name: "firestore.rules", content: src }] },
    testSuite: { testCases: cases.map((c) => c.tc) },
  })).body;
  if (res.issues?.length) console.log("ISSUES", JSON.stringify(res.issues, null, 1));
  let failed = 0;
  (res.testResults || []).forEach((r, i) => {
    const ok = r.state === "SUCCESS";
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${cases[i].expect.padEnd(5)} ${cases[i].what}${ok ? "" : "  " + JSON.stringify(r.debugMessages || r.errorPosition || r.functionCalls || "")}`);
  });
  if (!res.testResults) console.log(JSON.stringify(res).slice(0, 800));
  console.log(res.testResults ? `${res.testResults.length - failed} of ${res.testResults.length} passed` : "no results");
  process.exit(failed || !res.testResults ? 1 : 0);
})().catch((e) => { console.error("ERR", e.message); process.exit(1); });
