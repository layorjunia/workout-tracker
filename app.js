/* Workout Tracker — single-file app. State lives in localStorage. */

const APP_VERSION = "1.0.0";
const STORAGE_KEY = "workout-tracker:v1";

// Pre-seeded exercise library, extracted from the user's spreadsheet history.
const SEED = {
  days: {
    "Day 1": ["Seated Chest Press Machine","Tricep Cable Pushdown","Seated Shoulder Press","Tricep Dips (Assisted)","Pectoral Fly","Ab Twist Machine","Tricep Cable Pushdown Rope","Dumbbell Side Lateral Raise"],
    "Day 2": ["Row Machine","Wide Grip Pull-up (Assisted)","Preacher Curl","Lat Pulldown","Barbell Shrugs","Cable Ab Curl","Cable Face Pull"],
    "Day 3": [],
    "Day 4": ["Chest Press Machine","Wide Grip Pull-up (Assisted)","Neck Flexion","Tricep Dips (Assisted)","Preacher Curl"],
    "Day 5": ["Squats","Barbell Shrugs","Roman Chair","Leg Curl Machine","Hip Abduction","Ab Twist Machine","Seated Leg Extension","Hip Adduction","Squats Leg Press","Ab Oblique Crunch Machine","Calf Raises"],
  },
  exercises: [
    {name:"Ab Oblique Crunch Machine", defaultSets:3, defaultRepRange:"10–12", days:["Day 5"]},
    {name:"Ab Twist Machine", defaultSets:3, defaultRepRange:"12-15", days:["Day 1","Day 5"]},
    {name:"Barbell Shrugs", defaultSets:3, defaultRepRange:"8–10", days:["Day 2","Day 5"]},
    {name:"Cable Ab Curl", defaultSets:3, defaultRepRange:"10–15", days:["Day 2"]},
    {name:"Cable Face Pull", defaultSets:3, defaultRepRange:"10–15", days:["Day 2"]},
    {name:"Calf Raises", defaultSets:3, defaultRepRange:"10–15", days:["Day 5"]},
    {name:"Chest Press Machine", defaultSets:3, defaultRepRange:"8-12", days:["Day 4"]},
    {name:"Dumbbell Side Lateral Raise", defaultSets:3, defaultRepRange:"8–10", days:["Day 1"]},
    {name:"Hip Abduction", defaultSets:3, defaultRepRange:"10–12", days:["Day 5"]},
    {name:"Hip Adduction", defaultSets:3, defaultRepRange:"10–12", days:["Day 5"]},
    {name:"Lat Pulldown", defaultSets:3, defaultRepRange:"8–10", days:["Day 2"]},
    {name:"Leg Curl Machine", defaultSets:3, defaultRepRange:"10–12", days:["Day 5"]},
    {name:"Neck Flexion", defaultSets:3, defaultRepRange:"8-12", days:["Day 4"]},
    {name:"Pectoral Fly", defaultSets:3, defaultRepRange:"8–12", days:["Day 1"]},
    {name:"Preacher Curl", defaultSets:3, defaultRepRange:"8–10", days:["Day 2","Day 4"]},
    {name:"Roman Chair", defaultSets:3, defaultRepRange:"12–15", days:["Day 5"]},
    {name:"Row Machine", defaultSets:3, defaultRepRange:"8–10", days:["Day 2"]},
    {name:"Seated Chest Press Machine", defaultSets:3, defaultRepRange:"10–15", days:["Day 1"]},
    {name:"Seated Leg Extension", defaultSets:3, defaultRepRange:"10–12", days:["Day 5"]},
    {name:"Seated Shoulder Press", defaultSets:3, defaultRepRange:"10–12", days:["Day 1"]},
    {name:"Squats", defaultSets:3, defaultRepRange:"8–10", days:["Day 5"]},
    {name:"Squats Leg Press", defaultSets:3, defaultRepRange:"8–10", days:["Day 5"]},
    {name:"Tricep Cable Pushdown", defaultSets:3, defaultRepRange:"10–12", days:["Day 1"]},
    {name:"Tricep Cable Pushdown Rope", defaultSets:3, defaultRepRange:"10–12", days:["Day 1"]},
    {name:"Tricep Dips (Assisted)", defaultSets:3, defaultRepRange:"8–10", days:["Day 1","Day 4"]},
    {name:"Wide Grip Pull-up (Assisted)", defaultSets:3, defaultRepRange:"10–15", days:["Day 2","Day 4"]},
    // Cardio (added v2)
    {name:"Running (Treadmill)",   type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
    {name:"Running (Outdoor)",     type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
    {name:"Stationary Bike",       type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
    {name:"Elliptical",            type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
    {name:"Rowing Machine (Erg)",  type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
    {name:"StairMaster",           type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
    {name:"Incline Walk",          type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
    {name:"HIIT",                  type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
    // Timed holds (seconds per set)
    {name:"Plank",                 type:"timed", defaultSets:3, defaultRepRange:"45–60s", days:[]},
    {name:"Side Plank",            type:"timed", defaultSets:3, defaultRepRange:"30–45s", days:[]},
    {name:"Dead Hang",             type:"timed", defaultSets:3, defaultRepRange:"30–60s", days:[]},
    {name:"Wall Sit",              type:"timed", defaultSets:3, defaultRepRange:"45–60s", days:[]},
    // Bodyweight (reps only)
    {name:"Push-ups",              type:"bodyweight", defaultSets:3, defaultRepRange:"15–25", days:[]},
    {name:"Sit-ups",               type:"bodyweight", defaultSets:3, defaultRepRange:"15–25", days:[]},
    {name:"Burpees",               type:"bodyweight", defaultSets:3, defaultRepRange:"10–15", days:[]},
    {name:"Bodyweight Squats",     type:"bodyweight", defaultSets:3, defaultRepRange:"15–25", days:[]},
    {name:"Lunges",                type:"bodyweight", defaultSets:3, defaultRepRange:"10–15", days:[]},
    // Riding-specific (added v3)
    {name:"Bird Dog",              type:"bodyweight", defaultSets:3, defaultRepRange:"12/side", days:[]},
    {name:"Superman",              type:"bodyweight", defaultSets:3, defaultRepRange:"15", days:[]},
    {name:"Russian Twists",        type:"bodyweight", defaultSets:3, defaultRepRange:"20 (10/side)", days:[]},
    {name:"Two-Point Hold",        type:"timed", defaultSets:4, defaultRepRange:"max · freestanding", days:[]},
    {name:"Single-Leg Balance Hold", type:"timed", defaultSets:3, defaultRepRange:"30–45s/leg", days:[]},
    {name:"Bulgarian Split Squat", defaultSets:3, defaultRepRange:"10/leg", days:[]},
    {name:"Sumo Squat",            defaultSets:3, defaultRepRange:"15", days:[]},
    {name:"Single-Leg Romanian Deadlift", defaultSets:3, defaultRepRange:"10/leg", days:[]},
    {name:"Horseback Riding",      type:"cardio", defaultSets:1, defaultRepRange:"", days:[]},
  ],
};

// Exercise types and how their sets are logged.
const EXERCISE_TYPES = {
  strength:   { label: "Strength",   hint: "weight × reps" },
  bodyweight: { label: "Bodyweight", hint: "reps only" },
  timed:      { label: "Timed",      hint: "seconds per set" },
  cardio:     { label: "Cardio",     hint: "duration · distance · heart rate" },
};
function exerciseType(ex) { return EXERCISE_TYPES[ex?.type] ? ex.type : "strength"; }
function blankSet(type) {
  switch (type) {
    case "cardio":     return { duration: "", distance: "", avgHR: "" };
    case "timed":      return { seconds: "", load: "" };      // load = added weight, optional
    case "bodyweight": return { reps: "", load: "" };   // load = added weight (belt/vest), optional
    default:           return { load: "", reps: "" };
  }
}
// Reshape an entry's sets to the exercise's current type, keeping any fields the
// two shapes share (reps/load survive strength ↔ bodyweight; cardio resets).
function normalizeEntrySets(entry, type) {
  const shape = Object.keys(blankSet(type));
  let changed = false;
  entry.sets = (entry.sets || []).map(s => {
    const keys = Object.keys(s || {});
    if (keys.length === shape.length && keys.every(k => shape.includes(k))) return s;
    const out = blankSet(type);
    for (const k of shape) if (s && s[k] !== undefined) out[k] = s[k];
    changed = true;
    return out;
  });
  if (!entry.sets.length) { entry.sets.push(blankSet(type)); changed = true; }
  if (changed) saveState();
}
function setHasData(s) {
  return Object.values(s || {}).some(v => v !== "" && v != null);
}

// Default workout templates — copied into state.templates on first launch.
// User edits live on state.templates; this constant is only the seed.
// v2 (2026-07): updated to reflect what Jacob actually does now per recent workout logs.
const DEFAULT_TEMPLATES = [
  {
    id: "tpl-push",
    name: "Push",
    subtitle: "Chest · Shoulders · Triceps",
    exercises: [
      "Bench Press",
      "Decline Chest Press - Barbell",
      "Overhead Military Press",
      "Dumbbell Side Lateral Raise",
      "Pectoral Fly",
      "Tricep Cable Pushdown",
    ],
  },
  {
    id: "tpl-pull",
    name: "Pull",
    subtitle: "Back · Biceps",
    exercises: [
      "Row Machine",
      "Lat Pulldown",
      "Preacher Curl",
      "Hammer Dumbbell Curl",
      "Cable Face Pull",
    ],
  },
  {
    id: "tpl-legs",
    name: "Legs",
    subtitle: "Quads · Hamstrings · Glutes · Calves",
    exercises: [
      "Squats Leg Press",
      "Seated Leg Extension",
      "Leg Curl Machine",
      "Hip Abduction",
      "Standing Calf Raise",
      "Back Extension",
    ],
  },
  {
    id: "tpl-mix",
    name: "Mix",
    subtitle: "Full body · upper + lower",
    exercises: [
      "Bench Press",
      "Row Machine",
      "Squats Leg Press",
      "Preacher Curl",
      "Ab Twist Machine",
    ],
  },
  {
    id: "tpl-rider-core",
    name: "Rider Core",
    subtitle: "Position · stability · 2x/week",
    exercises: [
      "Plank",
      "Side Plank",
      "Bird Dog",
      "Superman",
      "Russian Twists",
      "Two-Point Hold",
      "Wall Sit",
    ],
  },
  {
    id: "tpl-rider-legs",
    name: "Rider Legs",
    subtitle: "Legs · balance · 1–2x/week",
    exercises: [
      "Squats",
      "Bulgarian Split Squat",
      "Sumo Squat",
      "Single-Leg Romanian Deadlift",
      "Single-Leg Balance Hold",
      "Two-Point Hold",
      "Wall Sit",
    ],
  },
  {
    id: "tpl-cardio",
    name: "Cardio",
    subtitle: "Walk",
    exercises: [
      "Incline Walk",
    ],
  },
];

// What a new person starts with: a general library and the usual splits. The lists above are what the
// app first shipped with, kept for the accounts that already have them.
const STARTER_EXERCISES = [
  ...SEED.exercises.filter(e => !["Two-Point Hold", "Horseback Riding", "Calf Raises"].includes(e.name)),
  ...["Bench Press", "Deadlift", "Overhead Press", "Barbell Row", "Dumbbell Curl", "Standing Calf Raise", "Back Extension"]
    .map(name => ({ name, defaultSets: 3, defaultRepRange: "8–12" })),
].map(e => ({ ...e, days: [] }));
const STARTER_TEMPLATES = [
  { id: "tpl-push", name: "Push", subtitle: "Chest · Shoulders · Triceps",
    exercises: ["Bench Press", "Overhead Press", "Dumbbell Side Lateral Raise", "Pectoral Fly", "Tricep Cable Pushdown"] },
  { id: "tpl-pull", name: "Pull", subtitle: "Back · Biceps",
    exercises: ["Lat Pulldown", "Row Machine", "Dumbbell Curl", "Cable Face Pull"] },
  { id: "tpl-legs", name: "Legs", subtitle: "Quads · Hamstrings · Glutes · Calves",
    exercises: ["Squats", "Squats Leg Press", "Leg Curl Machine", "Seated Leg Extension", "Standing Calf Raise"] },
  { id: "tpl-full", name: "Full body", subtitle: "Upper and lower",
    exercises: ["Squats", "Bench Press", "Barbell Row", "Overhead Press", "Plank"] },
  { id: "tpl-cardio", name: "Cardio", subtitle: "Walk", exercises: ["Incline Walk"] },
];

// Names of the ORIGINAL (v1) default template exercises — used by the migration
// to detect untouched templates that should be upgraded to v2 defaults.
const V1_DEFAULT_TEMPLATE_EXERCISES = {
  "Push": ["Seated Chest Press Machine","Pectoral Fly","Seated Shoulder Press","Dumbbell Side Lateral Raise","Tricep Cable Pushdown"],
  "Pull": ["Row Machine","Lat Pulldown","Wide Grip Pull-up (Assisted)","Preacher Curl","Cable Face Pull"],
  "Legs": ["Squats","Seated Leg Extension","Leg Curl Machine","Hip Abduction","Hip Adduction","Calf Raises"],
  "Mix":  ["Chest Press Machine","Lat Pulldown","Squats","Tricep Dips (Assisted)","Ab Twist Machine"],
};

/* ───────── Icons (inline SVG, currentColor) ───────── */
const ICON = {
  trash: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/></svg>`,
  edit:  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  watch: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="5" width="12" height="14" rx="3"/><path d="M9 2h6M9 22h6M12 9v3l2 1"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 21s-7-4.6-9.3-9A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9Z"/></svg>`,
  flame: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 1-3s0 2 2 2c0-3-1-5 2-9Z"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  link: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1-1"/></svg>`,
  cloudOff: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4 4 0 0 1-.6-7.95A6 6 0 0 1 17.4 8.5M20 15.5A3.5 3.5 0 0 0 17 12"/><path d="M3 3l18 18"/></svg>`,
};

/* ───────── Helpers ───────── */
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0,10);
};
const nowHHMM = () => {
  const d = new Date();
  return d.toTimeString().slice(0, 5); // "HH:MM" in local time
};
function durationMinutes(start, end) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let mins = (eh * 60 + em) - (sh * 60 + sm);
  if (mins < 0) mins += 24 * 60; // wrap past midnight
  return mins;
}
function durationLabel(start, end) {
  const m = durationMinutes(start, end);
  if (!m) return "—";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0 ? `${h} hr` : `${h}h ${r}m`;
}
const parseNum = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
// Typed amounts keep up to two decimals, and sums of them are rounded back to two (0.7 + 0.1 is 0.8).
const round2 = (x) => Math.round(x * 100) / 100;
// Miles read "5.0", or "2.25" when that is what was typed.
const milesText = (x) => (+x).toFixed(Math.abs(x * 10 - Math.round(x * 10)) > 1e-6 ? 2 : 1);
const fmt = (n, d=0) => {
  if (n === 0 || !Number.isFinite(n)) return "0";
  return n.toLocaleString(undefined, {maximumFractionDigits: d, minimumFractionDigits: 0});
};

// Brzycki estimated 1RM: load * 36 / (37 - reps); guard reps > 36
const oneRM = (load, reps) => {
  if (!load || !reps) return 0;
  if (reps >= 37) return load;
  return load * 36 / (37 - reps);
};
const setVolume = (load, reps) => parseNum(load) * parseNum(reps);

// Body / nutrition math
const ACTIVITY_MULT = {
  sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9
};
function calcBMI(p) {
  if (!p.height || !p.weight) return 0;
  return 703 * p.weight / (p.height * p.height); // imperial
}
function bmiCategory(bmi) {
  if (!bmi) return "";
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}
function calcBMR(p) {
  if (!p.height || !p.weight || !p.age) return 0;
  const wKg = p.weight / 2.2046226218;
  const hCm = p.height * 2.54;
  const base = 10 * wKg + 6.25 * hCm - 5 * p.age;
  return base + (p.sex === "female" ? -161 : 5);
}
function calcTDEE(p) {
  return calcBMR(p) * (ACTIVITY_MULT[p.activity] || 1.55);
}
function macrosToKcal(m) {
  return (parseNum(m.protein)) * 4 + (parseNum(m.carbs)) * 4 + (parseNum(m.fat)) * 9;
}
// Effective macros for a date: anything you typed wins; otherwise what
// MyFitnessPal / Cronometer wrote to Apple Health (synced into n.health).
function effectiveNutrition(n) {
  const h = (n && n.health) || {};
  const pick = (k) => (n && n[k] !== "" && n[k] != null) ? parseNum(n[k]) : (h[k] != null ? h[k] : null);
  const protein = pick("protein"), carbs = pick("carbs"), fat = pick("fat");
  const manualAny = n && ["protein","carbs","fat"].some(k => n[k] !== "" && n[k] != null);
  // Calories: Health's logged total is more accurate than 4/4/9 when nothing was typed
  const kcal = manualAny || h.calories == null
    ? (protein || 0) * 4 + (carbs || 0) * 4 + (fat || 0) * 9
    : h.calories;
  return { protein, carbs, fat, kcal, fromHealth: !manualAny && Object.keys(h).length > 0, hasAny: !!(protein || carbs || fat || kcal) };
}
// ── Body weight over time ──────────────────────────────────────────────────
// Readings come from the manual log (state.bodyweight) and from Apple Health
// (state.health.daily[date].weightLbs). bodyweightOn(date) returns the latest
// reading on or before that date — what you actually weighed when you did the
// pull-ups — falling back to the profile weight.
let _bwIndex = null, _bwIndexSig = null;
function bodyweightIndex() {
  const sig = (state.lastModified || 0) + ":" + (state.bodyweight?.length || 0) + ":" + Object.keys(state.health?.daily || {}).length;
  if (_bwIndex && _bwIndexSig === sig) return _bwIndex;
  const byDate = new Map();
  for (const [d, v] of Object.entries(state.health?.daily || {})) if (v && Number.isFinite(+v.weightLbs) && +v.weightLbs > 0) byDate.set(d, { date: d, lbs: +v.weightLbs, source: "health" });
  for (const e of state.bodyweight || []) if (e && e.date && Number.isFinite(+e.lbs) && +e.lbs > 0) byDate.set(e.date, { date: e.date, lbs: +e.lbs, source: e.source || "manual" }); // manual wins for the same day
  _bwIndex = Array.from(byDate.values()).sort((x, y) => x.date.localeCompare(y.date));
  _bwIndexSig = sig;
  return _bwIndex;
}
function bodyweightOn(date) {
  const idx = bodyweightIndex();
  let lo = 0, hi = idx.length - 1, best = null;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (idx[m].date <= date) { best = idx[m]; lo = m + 1; } else hi = m - 1; }
  if (best) return { lbs: best.lbs, date: best.date, source: best.source };
  const p = state.profile?.weight;
  return p ? { lbs: +p, date: null, source: "profile" } : null;
}
function latestBodyweight() {
  const idx = bodyweightIndex();
  return idx.length ? idx[idx.length - 1] : (state.profile?.weight ? { lbs: +state.profile.weight, date: null, source: "profile" } : null);
}
function logBodyweight(lbs, date = todayISO()) {
  const v = parseNum(lbs); if (!(v > 0)) return false;
  state.bodyweight = state.bodyweight || [];
  const i = state.bodyweight.findIndex(e => e.date === date);
  const entry = { date, lbs: round2(v), source: "manual", updatedAt: Date.now() };
  if (i >= 0) state.bodyweight[i] = entry; else state.bodyweight.push(entry);
  state.bodyweight.sort((x, y) => x.date.localeCompare(y.date));
  state.profile.weight = entry.lbs;   // keep BMI / TDEE current
  saveState();
  return true;
}
// Effective load for a bodyweight-type set on a date: body weight + added
function effectiveLoad(set, date) {
  const bw = bodyweightOn(date);
  return (bw ? bw.lbs : 0) + parseNum(set?.load);
}

// Sleep score — Apple's published watchOS formula, recomputed from the same
// HealthKit stage data Apple uses: duration 50 pts, bedtime consistency 30 pts,
// interruptions 20 pts. Apple does NOT expose its own score to apps (verified
// against the iOS 26.2 SDK), so this is the closest legitimate reconstruction;
// expect it to track the Health app within a few points, not match exactly.
function sleepScoreFor(date) {
  const d = state.health?.daily?.[date];
  const hours = d?.sleepHours;
  if (!Number.isFinite(+hours) || hours <= 0) return null;

  // Duration — 50 pts, full credit at 7.5 h
  const durationPts = 50 * Math.min(1, hours / 7.5);

  // Interruptions — 20 pts, drained by time awake inside the night block
  let interruptPts;
  if (d.sleepAwakeMin != null) {
    interruptPts = 20 * Math.max(0, 1 - d.sleepAwakeMin / 60);
  } else {
    interruptPts = 16;                          // no stage detail → neutral 80%
  }

  // Bedtime consistency — 30 pts vs the median onset of the prior 14 nights
  let consistencyPts = 24;                      // neutral until a baseline exists
  if (d.sleepOnsetMin != null) {
    const prior = [];
    for (let i = 1; i <= 14; i++) {
      const dd = new Date(date + "T00:00:00"); dd.setDate(dd.getDate() - i);
      const p = state.health?.daily?.[isoDateLocal(dd)];
      if (p?.sleepOnsetMin != null) prior.push(p.sleepOnsetMin);
    }
    if (prior.length >= 3) {
      prior.sort((x, y) => x - y);
      const med = prior[Math.floor(prior.length / 2)];
      let diff = Math.abs(d.sleepOnsetMin - med);
      diff = Math.min(diff, 1440 - diff);       // clock wrap
      consistencyPts = diff <= 20 ? 30 : 30 * Math.max(0, 1 - (diff - 20) / 130);
    }
  }
  return Math.round(durationPts + interruptPts + consistencyPts);
}

// ── Step streak ───────────────────────────────────────────────────────────
// A day is "hit" when health.daily[date].stepsToday >= settings.stepGoal.
// The streak counts consecutive hit days ending yesterday; today extends it
// live once hit, but an unfinished today never breaks it.
function stepsFor(date) {
  const rec = state.health?.daily?.[date];
  if (!rec) return null;
  const vals = [rec.stepsToday, rec.stepsPeak].map(Number).filter(Number.isFinite);
  return vals.length ? Math.max(...vals) : null;
}
// Apple Health undercounts Jacob's steps (measured: 7k reported ≈ 10k real).
// Raw HealthKit values stay stored untouched; the factor applies at read time, and each day uses the factor
// that was in force on it: settings.stepCalHistory lists { from, apple, actual }, and changing the pair adds
// an entry from today, so earlier days keep the numbers they had. "0000-00-00" reaches back to the first day.
const calFactor = (a, b) => (a > 0 && b > 0) ? Math.min(3, Math.max(0.5, b / a)) : 1;
function stepCalibration(date = todayISO()) {
  const h = state.settings.stepCalHistory;
  if (!Array.isArray(h) || !h.length) return calFactor(+state.settings.stepCalApple, +state.settings.stepCalActual);
  let e = null;
  for (const x of h) { if (x.from <= date) e = x; else break; }
  return e ? calFactor(+e.apple, +e.actual) : 1;
}
function calSteps(raw, date = todayISO()) {
  return raw == null ? null : Math.round(raw * stepCalibration(date));
}
// The pair in the settings was just changed: it counts from today on.
function noteStepCalibration() {
  const s = state.settings, today = todayISO();
  const entry = { from: today, apple: s.stepCalApple ?? null, actual: s.stepCalActual ?? null };
  const h = (s.stepCalHistory ||= []);
  if (h.length && h[h.length - 1].from === today) h[h.length - 1] = entry; else h.push(entry);
}
// Weekly workout goal: completed sessions (with logged data) in the current
// Monday-start week.
// A session only counts toward the weekly goal if it was real work: at least
// 4 logged sets, or any cardio (a ride or a walk counts however few "sets" it
// records). Everything still shows in History and Progress — this gate is only
// about the weekly workout target.
const WEEKLY_MIN_SETS = 4;
function countsTowardWeeklyGoal(w) {
  if (!w) return false;
  let sets = 0;
  for (const e of w.entries || []) {
    const logged = (e.sets || []).filter(setHasData);
    if (!logged.length) continue;
    if (exerciseType(state.exercises.find(x => x.id === e.exerciseId)) === "cardio") return true;
    sets += logged.length;
  }
  return sets >= WEEKLY_MIN_SETS;
}
function workoutsThisWeek() {
  const now = new Date(todayISO() + "T00:00:00");
  const mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const start = isoDateLocal(mon);
  return state.workouts.filter(w =>
    w.id !== activeWorkoutId && w.date >= start && w.date <= todayISO() &&
    countsTowardWeeklyGoal(w)).length;
}

// Monday-start week containing a date.
function weekStartOf(iso) {
  const d = new Date(iso + "T00:00:00");
  const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoDateLocal(mon);
}

function streakInfo(today = todayISO()) {
  const goal = state.settings.stepGoal || 10000;
  const todaySteps = calSteps(stepsFor(today), today);
  const days = [];
  for (let i = 0; i < 400; i++) {
    const d = new Date(today + "T00:00:00"); d.setDate(d.getDate() - i);
    const iso = isoDateLocal(d);
    const steps = iso === today ? todaySteps : calSteps(stepsFor(iso), iso);
    days.push({ date: iso, steps, hit: steps != null && steps >= goal, known: steps != null });
  }

  // Weekly buffer: a day under the goal still counts while the week is less than
  // one day's goal behind pace, and a day that fell behind counts back as soon as a
  // later day in the same week catches the week up. Today is judged as if it ended now.
  let runWeek = null, runTotal = 0, weekTotal = 0, weekTarget = goal;
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i];
    const ws = weekStartOf(d.date);
    if (ws !== runWeek) { runWeek = ws; runTotal = 0; }
    runTotal += d.steps || 0;
    const dayNumber = Math.round((new Date(d.date + "T00:00:00") - new Date(ws + "T00:00:00")) / 86400000) + 1;
    d.week = ws;
    d.onPace = goal * dayNumber - runTotal < goal;
    if (i === 0) { weekTotal = runTotal; weekTarget = goal * dayNumber; }
  }
  let laterWeek = null, laterOnPace = false;
  for (let i = 0; i < days.length; i++) {   // newest first: carry the catch-up back
    const d = days[i];
    if (d.week !== laterWeek) { laterWeek = d.week; laterOnPace = false; }
    if (d.onPace) laterOnPace = true;
    d.rescued = !d.hit && laterOnPace;
    d.counts = d.hit || d.rescued;
  }

  let streak = 0;
  for (let i = 1; i < days.length; i++) {         // start yesterday
    if (days[i].counts) streak++;
    else break;
  }
  const todayHit = days[0].counts;
  const streakBase = streak;          // completed days before today
  if (todayHit) streak++;
  const last14 = days.slice(0, 14).reverse();
  const wk = workoutsThisWeek();
  const wkGoal = state.settings.workoutGoalPerWeek || 4;
  const thisWeek = { total: weekTotal, needWithToday: weekTarget };
  return { goal, streak, streakBase, todayHit, todayGoalMet: days[0].hit,
           todaySteps: todaySteps ?? 0, last14, pct: Math.min(1, (todaySteps || 0) / goal),
           workouts: wk, workoutGoal: wkGoal, weekHit: wk >= wkGoal,
           week: thisWeek, weekRescued: !!days[0].rescued, weekFullGoal: goal * 7,
           days };                                    // newest first: { date, steps, hit, known, rescued, counts }
}

// ── Long-term step goal ──
// Same arithmetic as StepEngine.longGoalProgress (Swift), so the browser agrees with the phone.
const daysBetweenISO = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);

function longGoalProgress(plan, today, doneBefore, todaySteps) {
  if (!plan || !(plan.target > 0) || !plan.start || !plan.end) return null;
  const span = daysBetweenISO(plan.start, plan.end);
  if (!(span >= 0)) return null;
  const n = span + 1, target = plan.target;
  const sinceStart = daysBetweenISO(plan.start, today), untilEnd = daysBetweenISO(today, plan.end);
  const make = (phase, total, need, daysLeft, startsIn = 0) => ({
    target, start: plan.start, end: plan.end, phase, total, percent: total / target,
    perDay: Math.ceil(need - 1e-9), need, daysLeft, totalDays: n, startsIn,
  });
  if (sinceStart < 0) return make("upcoming", 0, target / n, n, -sinceStart);
  if (untilEnd < 0) return make(doneBefore >= target ? "reached" : "ended", doneBefore, 0, 0);
  const left = n - sinceStart, total = round2(doneBefore + todaySteps);
  if (total >= target) return make("reached", total, 0, left);
  const remaining = target - doneBefore, quota = remaining / left;
  const need = left > 1 && todaySteps > quota ? (remaining - todaySteps) / (left - 1) : quota;
  return make("active", total, need, left);
}

function longGoalFromState(today = todayISO()) {
  const plan = state.settings.stepLongGoal;
  if (!plan) return null;
  let done = 0, todayIn = 0;
  for (let d = plan.start, i = 0; d <= plan.end && d <= today && i < 800; d = addDaysISO(d, 1), i++) {
    const v = calSteps(stepsFor(d), d) || 0;
    if (d < today) done += v; else todayIn = v;
  }
  return longGoalProgress(plan, today, done, todayIn);
}

// ── Steps (iPhone) ──
// On the iPhone, step totals come only from the native HealthKit read, keyed by
// the day each total measured, and are stored under that key as-is.
const stepBridge = () => (window.Capacitor?.isNativePlatform?.() && window.Capacitor?.Plugins?.StreakBridge?.refresh)
  ? window.Capacitor.Plugins.StreakBridge : null;
let nativeSteps = null;
let stepsInFlight = null;
let stepsTimer = null;
let stepPick = { date: "", src: "" };      // the day open under the chart or the grid
let stepScrub = "";                       // the day under a finger on the chart

function qualifyingWorkoutDates() {
  const from = addDaysISO(todayISO(), -21);
  return state.workouts
    .filter(w => w.id !== activeWorkoutId && w.date >= from && countsTowardWeeklyGoal(w))
    .map(w => w.date);
}

function refreshSteps() {
  const bridge = stepBridge();
  if (!bridge) { renderSteps(); return Promise.resolve(); }
  if (stepsInFlight) return stepsInFlight;
  stepsInFlight = (async () => {
    try {
      const res = await bridge.refresh({
        hasSettings: true,
        goal: state.settings.stepGoal || 10000,
        calApple: state.settings.stepCalApple ?? null,
        calActual: state.settings.stepCalActual ?? null,
        calHistory: state.settings.stepCalHistory ?? [],
        workoutGoal: state.settings.workoutGoalPerWeek || 4,
        reminderEnabled: !!state.settings.stepReminder,
        reminderHour: state.settings.stepReminderHour || 19,
        workoutDates: qualifyingWorkoutDates(),
        longTarget: state.settings.stepLongGoal?.target ?? null,
        longStart: state.settings.stepLongGoal?.start ?? null,
        longEnd: state.settings.stepLongGoal?.end ?? null,
      });
      if (res?.summary) nativeSteps = res.summary;
      if (res?.readOK && res.counts) storeNativeStepCounts(res.summary?.date, res.counts, res.peaks || {});
    } catch (e) {
      console.warn("[steps] refresh failed:", e?.message || e);
    } finally {
      stepsInFlight = null;
    }
    renderSteps();
    renderGoalsIfIdle();
    checkCheers();
  })();
  return stepsInFlight;
}

function storeNativeStepCounts(today, counts, peaks) {
  if (!today) return;
  state.health = state.health || { lastFetch: null, data: null, lastError: null, daily: {} };
  const daily = (state.health.daily ||= {});
  const oldest = addDaysISO(today, -399);
  const dates = new Set([...Object.keys(counts), ...Object.keys(peaks)]);
  for (const [date, rec] of Object.entries(daily)) {
    if (date >= oldest && date <= today && rec?.stepsToday != null) dates.add(date);
  }
  const now = Date.now();
  let changed = false;
  for (const date of dates) {
    if (date < oldest) continue;
    const raw = Math.round(Number(counts[date]) || 0);
    const peak = Math.round(Number(peaks[date]) || 0);
    const rec = (daily[date] ||= {});
    if (rec.stepsToday !== raw || (rec.stepsPeak || 0) !== peak) {
      rec.stepsToday = raw;
      rec.stepsPeak = peak;
      rec.updatedAt = now;
      changed = true;
    }
  }
  if (changed) saveState();
}

function attachDailyContext(w) {
  const h = healthFor(w.date);
  if (!h) return;
  w.health = w.health || {};
  if (h.sleepHours != null && w.health.sleepHours == null) {
    w.health.sleepHours = h.sleepHours;
    const sc = sleepScoreFor(w.date);
    if (sc != null) w.health.sleepScore = sc;
  }
  if (h.stepsToday != null && w.health.steps == null) w.health.steps = h.stepsToday;
}

function proteinGoalFor(p) {
  const g = state.profile?.goals?.protein;
  if (g) return g;
  return p?.weight ? Math.round(p.weight * 0.8) : null;   // 0.8 g/lb default
}
function calorieGoalFor(p) {
  const g = state.profile?.goals?.calories;
  if (g) return g;
  const t = calcTDEE(p);
  return t ? Math.round(t) : null;
}

function getNutritionFor(date) {
  return state.nutrition.find(n => n.date === date) ||
    { date, protein: "", carbs: "", fat: "", notes: "" };
}
function upsertNutrition(date, patch) {
  let n = state.nutrition.find(x => x.date === date);
  if (!n) {
    n = { date, protein: "", carbs: "", fat: "", notes: "" };
    state.nutrition.push(n);
  }
  Object.assign(n, patch, { updatedAt: Date.now() });
  saveState();
  return n;
}
function relativeTime(ts) {
  if (!ts) return "Never synced";
  const diff = (Date.now() - ts) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff/60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)} hr ago`;
  return `${Math.floor(diff/86400)} days ago`;
}

// ISO week (Mon-start). Returns {year, week, key:"YYYY-Www", label}
function isoWeek(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const target = new Date(d.valueOf());
  const dayNum = (d.getDay() + 6) % 7; // Mon=0
  target.setDate(target.getDate() - dayNum + 3);
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const diff = target - firstThursday;
  const week = 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000));
  const year = target.getFullYear();
  return {
    year, week,
    key: `${year}-W${String(week).padStart(2,"0")}`,
    label: `W${week} ’${String(year).slice(2)}`,
  };
}
function weekStart(yearWeekKey) {
  const [y, w] = yearWeekKey.split("-W").map(Number);
  const d = new Date(y, 0, 4);
  const dayNum = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dayNum + (w - 1) * 7);
  return d;
}
function prettyDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, {weekday:"short", month:"short", day:"numeric"});
}

/* ───────── Storage ───────── */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return migrate(parsed);
    }
  } catch (e) {
    console.error("loadState failed", e);
  }
  return defaultState();
}
let lastSavedAt = null;

// Persist to localStorage and schedule a cloud push. This is the ONLY path
// that should stamp modification times: local edits bump state.lastModified
// and the active workout's updatedAt so the merge engine can tell which side
// of a conflict is newer.
function saveState() {
  try {
    const now = Date.now();
    state.lastModified = now;
    if (activeWorkoutId) {
      const w = state.workouts.find(x => x.id === activeWorkoutId);
      if (w) w.updatedAt = now;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    lastSavedAt = now;
    updateSavedIndicator();
    window.WorkoutSync?.scheduleCloudPush?.();   // no-op when signed out
    window.Friends?.schedulePublish?.();
    scheduleCheers();
  } catch (e) {
    console.error("saveState failed", e);
    const ind = document.getElementById("saved-indicator");
    if (ind) { ind.textContent = "⚠ Save failed"; ind.className = "saved-indicator failed"; }
  }
}
// Persist without claiming a local modification or pushing — used when we've
// adopted cloud state verbatim, or flushed on background with nothing new.
function saveStateLocalOnly() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

// Sync status (fed by firebase-sync.js) drives the saved indicator + banner.
let syncStatus = { online: typeof navigator !== "undefined" ? navigator.onLine !== false : true, pendingPush: false, lastPushAt: 0, signedIn: false };
function updateSavedIndicator() {
  const ind = document.getElementById("saved-indicator");
  if (ind && lastSavedAt) {
    const sec = Math.floor((Date.now() - lastSavedAt) / 1000);
    const ago = sec < 5 ? "" : sec < 60 ? ` ${sec}s ago` : sec < 3600 ? ` ${Math.floor(sec/60)}m ago` : ` ${Math.floor(sec/3600)}h ago`;
    ind.className = "saved-indicator";
    if (!syncStatus.online) { ind.textContent = `✓ Saved on device${ago} · offline`; ind.classList.add("offline"); }
    else if (syncStatus.signedIn && syncStatus.pendingPush) { ind.textContent = `✓ Saved${ago} · syncing…`; }
    else if (syncStatus.signedIn) { ind.textContent = `✓ Saved & synced${ago}`; }
    else { ind.textContent = `✓ Saved on device${ago}`; }
  }
  const banner = document.getElementById("net-banner");
  if (banner) banner.classList.toggle("hidden", syncStatus.online);
  if (activeWorkoutId) renderDuration(getWorkout(activeWorkoutId));
}
setInterval(updateSavedIndicator, 5000);

/* ───────── Merge engine ─────────
   Cloud state never blindly replaces local state. Collections merge by id with
   per-item updatedAt; deletions are carried as tombstones so a deleted workout
   can't be resurrected by a device that was offline; scalar sections fall back
   to whichever side saved more recently. Deterministic and idempotent, so two
   devices converge after one exchange and stop (no ping-pong pushes). */
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  return "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + stableStringify(v[k])).join(",") + "}";
}
function stateFingerprint(s) {
  const c = { ...s }; delete c.lastModified; return stableStringify(c);
}
function unionById(a = [], b = [], preferA) {
  const out = new Map();
  for (const item of b || []) if (item && item.id) out.set(item.id, item);
  for (const item of a || []) {
    if (!item || !item.id) continue;
    const other = out.get(item.id);
    if (!other) { out.set(item.id, item); continue; }
    const ta = item.updatedAt || 0, tb = other.updatedAt || 0;
    out.set(item.id, ta === tb ? (preferA ? item : other) : (ta > tb ? item : other));
  }
  return Array.from(out.values());
}
function mergeStates(local, remote) {
  if (!remote) return local;
  if (!local) return remote;
  const localNewer = (local.lastModified || 0) >= (remote.lastModified || 0);
  const newer = localNewer ? local : remote;
  const out = { ...newer };

  // Tombstones: union, keep the latest deletion time per id
  const tomb = {};
  for (const src of [remote.deletedWorkouts || {}, local.deletedWorkouts || {}])
    for (const [id, ts] of Object.entries(src)) tomb[id] = Math.max(tomb[id] || 0, ts || 0);
  out.deletedWorkouts = tomb;

  // Workouts: union by id, newer updatedAt wins, drop anything deleted after its last edit
  out.workouts = unionById(local.workouts, remote.workouts, localNewer)
    .filter(w => !(tomb[w.id] && tomb[w.id] >= (w.updatedAt || 0)))
    .sort((a, b) => (a.date + (a.createdAt || 0)).localeCompare(b.date + (b.createdAt || 0)));

  // Goals and what's been logged toward them: union by id, newer edit wins, and a
  // deletion beats anything not edited after it (a removed goal takes its tallies along)
  const mergeTombs = (a = {}, b = {}) => {
    const t = { ...b };
    for (const [id, ts] of Object.entries(a)) t[id] = Math.max(t[id] || 0, ts || 0);
    return t;
  };
  const gTomb = mergeTombs(local.deletedGoals, remote.deletedGoals);
  const tTomb = mergeTombs(local.deletedTallies, remote.deletedTallies);
  out.deletedGoals = gTomb;
  out.deletedTallies = tTomb;
  out.goals = unionById(local.goals, remote.goals, localNewer)
    .filter(g => !(gTomb[g.id] && gTomb[g.id] >= (g.updatedAt || 0)));
  const liveGoals = new Set(out.goals.map(g => g.id));
  out.tallies = unionById(local.tallies, remote.tallies, localNewer)
    .filter(t => liveGoals.has(t.goalId) && !(tTomb[t.id] && tTomb[t.id] >= (t.updatedAt || 0)))
    .sort((a, b) => (a.at || 0) - (b.at || 0) || String(a.id).localeCompare(String(b.id)));
  out.pastStepGoals = unionById(local.pastStepGoals, remote.pastStepGoals, localNewer)
    .filter(g => !(gTomb[g.id] && gTomb[g.id] >= (g.updatedAt || 0)))
    .sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0) || String(a.id).localeCompare(String(b.id)));
  // XP: entries and rewards are unioned like goals, and a removal beats anything not edited after it
  const xTomb = mergeTombs(local.deletedXp, remote.deletedXp);
  const xLive = (x) => !(xTomb[x.id] && xTomb[x.id] >= (x.updatedAt || 0));
  out.deletedXp = xTomb;
  out.xpEarned = unionById(local.xpEarned, remote.xpEarned, localNewer).filter(xLive)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)));
  out.xpSpent = unionById(local.xpSpent, remote.xpSpent, localNewer).filter(xLive)
    .sort((a, b) => (a.at || 0) - (b.at || 0) || String(a.id).localeCompare(String(b.id)));
  out.rewards = unionById(local.rewards, remote.rewards, localNewer).filter(xLive)
    .sort((a, b) => (a.cost || 0) - (b.cost || 0) || String(a.id).localeCompare(String(b.id)));
  out.xpSince = [local.xpSince, remote.xpSince].filter(Boolean).sort()[0];
  out.goalsSeeded = !!(local.goalsSeeded || remote.goalsSeeded);
  if (!local.starter || !remote.starter) delete out.starter;
  // Cheers: each goal's note is only rewritten by the device that saw the change, so the newest wins
  const notes = { ...(remote.cheers || {}) };
  for (const [k, v] of Object.entries(local.cheers || {})) if (!notes[k] || (v.at || 0) >= (notes[k].at || 0)) notes[k] = v;
  out.cheers = notes;

  // Exercises are displayed name-sorted, so a canonical order here costs nothing
  // and makes the merge order-independent. Templates keep their user-defined
  // order: the remote's sequence first, then anything only local has.
  out.exercises = unionById(local.exercises, remote.exercises, localNewer)
    .sort((a, b) => (a.name || "").localeCompare(b.name || "") || String(a.id).localeCompare(String(b.id)));
  out.templates = unionById(local.templates, remote.templates, localNewer);

  // Nutrition: keyed by date
  const nut = new Map();
  for (const src of localNewer ? [remote.nutrition, local.nutrition] : [local.nutrition, remote.nutrition])
    for (const n of src || []) {
      const prev = nut.get(n.date);
      if (!prev || (n.updatedAt || 0) >= (prev.updatedAt || 0)) nut.set(n.date, n);
    }
  out.nutrition = Array.from(nut.values()).sort((a, b) => a.date.localeCompare(b.date));

  // Body-weight log: keyed by date, newer edit wins
  const bwMap = new Map();
  for (const src of localNewer ? [remote.bodyweight, local.bodyweight] : [local.bodyweight, remote.bodyweight])
    for (const e of src || []) { const prev = bwMap.get(e.date); if (!prev || (e.updatedAt || 0) >= (prev.updatedAt || 0)) bwMap.set(e.date, e); }
  out.bodyweight = Array.from(bwMap.values()).sort((x, y) => x.date.localeCompare(y.date));

  // Health: latest snapshot wins; daily history unions by date
  const lh = local.health || {}, rh = remote.health || {};
  const lt = Date.parse(lh.data?.updatedAt || 0) || 0, rt = Date.parse(rh.data?.updatedAt || 0) || 0;
  const daily = { ...(rh.daily || {}) };
  for (const [d, v] of Object.entries(lh.daily || {})) {
    const r = daily[d];
    daily[d] = (v.updatedAt || 0) >= (r?.updatedAt || 0) ? { ...(r || {}), ...v } : { ...v, ...r };
  }
  out.health = { ...(lt >= rt ? lh : rh), daily };

  // Everything else (settings, profile, days, flags) comes from `newer` via the spread.
  out.lastModified = Math.max(local.lastModified || 0, remote.lastModified || 0);
  return out;
}
// Canonical forms for exercise identity. The key is punctuation-blind and
// singularizes each word, so "Pull-Ups", "Pull ups" and "Pull Up" all match —
// while staying conservative enough that "Row Machine" ≠ "Rowing Machine (Erg)".
const exNameKey = (name) => String(name || "")
  .trim().toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .split(/\s+/).filter(Boolean)
  .map(w => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) ? w.slice(0, -1) : w)
  .join(" ");
const exSlugId = (name) => "x-" + exNameKey(name).replace(/[^a-z0-9]+/g, "-");

// Same-movement names that normalization alone can't connect. Keyed by
// exNameKey(alias) → canonical display name. Reviewed against Jacob's real
// library (Aug 2026); look-alikes that are genuinely different movements
// (Chest Press Machine vs Seated CPM, Barbell vs Dumbbell Shrug, pushdown
// attachments, assisted vs free pull-ups) are deliberately NOT aliased.
const EXERCISE_ALIASES = {
  [exNameKey("Calf Raises")]: { name: "Standing Calf Raise" },
  [exNameKey("Treadmill 9 Incline")]: { name: "Incline Walk", type: "cardio" },
  [exNameKey("Barbell Shoulder Press")]: { name: "Overhead Military Press" },
  [exNameKey("Standing Chest Press")]: { name: "Chest Press Machine" },
};
const resolveExerciseName = (name) => EXERCISE_ALIASES[exNameKey(name)]?.name || name;
const exGroupKey = (name) => exNameKey(resolveExerciseName(name));

// Self-healing exercise dedupe. Historic bug: every device seeded its library
// with RANDOM ids, so after a two-device merge the same name existed twice and
// workout history split across the ids — "Lat Pulldown" showed no Prev even
// with months of sessions. Group by normalized name, keep the most-referenced
// id, relink every workout, and fold the duplicates' fields into the survivor.
// Runs inside migrate() (i.e., on every load and every cloud merge) and is
// idempotent, so devices converge no matter which order they sync in.
function dedupeExercises(s) {
  const refs = {};
  for (const w of s.workouts || [])
    for (const e of w.entries || []) refs[e.exerciseId] = (refs[e.exerciseId] || 0) + 1;

  const groups = new Map();
  for (const ex of s.exercises || []) {
    const k = exGroupKey(ex.name);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(ex);
  }

  const idMap = {};
  const nameMap = {};   // old display name → canonical display name (for templates)
  const keep = [];
  for (const [, list] of groups) {
    if (list.length === 1) {
      const solo = list[0];
      const meta = EXERCISE_ALIASES[exNameKey(solo.name)];
      if (meta && meta.name !== solo.name) {
        nameMap[solo.name] = meta.name;
        solo.name = meta.name;
        if (meta.type) solo.type = meta.type;
      }
      keep.push(solo);
      continue;
    }
    list.sort((x, y) =>
      (refs[y.id] || 0) - (refs[x.id] || 0) ||                       // most history wins
      (String(y.id).startsWith("x-") - String(x.id).startsWith("x-")) || // then deterministic ids
      String(x.id).localeCompare(String(y.id)));
    const canon = list[0];
    const canonMeta = EXERCISE_ALIASES[exNameKey(canon.name)];
    if (canonMeta && canonMeta.name !== canon.name) { nameMap[canon.name] = canonMeta.name; canon.name = canonMeta.name; }
    if (canonMeta?.type) canon.type = canonMeta.type;
    for (const dupe of list.slice(1)) {
      idMap[dupe.id] = canon.id;
      if (dupe.name !== canon.name) nameMap[dupe.name] = canon.name;
      // Fold anything useful the duplicate knew that the survivor doesn't
      if ((!canon.type || canon.type === "strength") && dupe.type && dupe.type !== "strength") canon.type = dupe.type;
      if (!canon.defaultRepRange && dupe.defaultRepRange) canon.defaultRepRange = dupe.defaultRepRange;
      canon.days = Array.from(new Set([...(canon.days || []), ...(dupe.days || [])]));
    }
    keep.push(canon);
  }

  if (Object.keys(idMap).length) s.exercises = keep;
  if (Object.keys(idMap).length || Object.keys(nameMap).length) {
    for (const w of s.workouts || []) {
      let touched = false;
      for (const e of w.entries || []) {
        if (idMap[e.exerciseId]) { e.exerciseId = idMap[e.exerciseId]; touched = true; }
      }
      if (touched) w.updatedAt = Date.now();
    }
    // Templates and day lists reference exercises BY NAME — follow the merge,
    // and de-dupe in case a template listed both spellings.
    for (const t of s.templates || []) {
      const seen = new Set();
      t.exercises = (t.exercises || [])
        .map(n => nameMap[n] || n)
        .filter(n => { const k = exGroupKey(n); if (seen.has(k)) return false; seen.add(k); return true; });
    }
    for (const day of Object.keys(s.days || {})) {
      const seen = new Set();
      s.days[day] = (s.days[day] || [])
        .map(n => nameMap[n] || n)
        .filter(n => { const k = exGroupKey(n); if (seen.has(k)) return false; seen.add(k); return true; });
    }
  }
  return s;
}

function defaultProfile() {
  return { height: 70, weight: 175, age: 28, sex: "male", activity: "moderate", goals: { calories: null, protein: null } };
}
function defaultState() {
  // Fresh installs are EMPTY: a general exercise library and splits, a blank profile and no goals.
  // Anything of a person's own arrives when they sign in.
  // migrate() fills in everything a later version added (goals, tallies, step settings...), so a
  // first launch has the same complete state as every launch after it.
  return migrate({
    schemaVersion: 1,
    starter: true,
    exercises: STARTER_EXERCISES.map(e => ({ id: exSlugId(e.name), ...e })),
    days: {},
    templates: JSON.parse(JSON.stringify(STARTER_TEMPLATES)),
    workouts: [],
    settings: { units: "lbs", theme: "dark", gistId: "" },
    profile: { ...defaultProfile(), height: "", weight: "", age: "" },
    nutrition: [],
    health: { lastFetch: null, data: null, lastError: null, daily: {} },
    bodyweight: [],
    deletedWorkouts: {},
    lastModified: 0,
    seedHistoryLoaded: true,
    goalsSeeded: true,
    stepsKeyedByDayV2: true,
    templatesV2Applied: true,
    templatesTopFourApplied: true,
    templatesRiderAdded: true,
    templatesRiderV2: true,
    templatesUserEditAug2026: true,
    historyDatesFixed: true,
  });
}
// Nothing of anyone's own yet, so there is nothing to lose by taking an account's copy as it is.
function isPristine(s) {
  const none = (a) => !(a && a.length);
  return none(s.workouts) && none(s.goals) && none(s.tallies) && none(s.pastStepGoals) && none(s.xpEarned) && none(s.xpSpent)
    && none(s.rewards) && none(s.bodyweight) && none(s.nutrition) && !s.settings?.stepLongGoal
    && !(s.templates || []).some(t => t.updatedAt) && !(s.exercises || []).some(e => e.updatedAt);
}
// `counts` = the logged exercises whose reps add to the goal on their own (matched by name).
// Leg press, split squats and assisted pull-ups are left out; they can be added per goal.
const REP_GOAL_SEEDS = [
  { id: "goal-pushups", name: "Push-ups", target: 1500, counts: ["Push-ups"] },
  { id: "goal-pullups", name: "Pull-ups", target: 350,  counts: ["Pull Ups"] },
  { id: "goal-squats",  name: "Squats",   target: 1500, counts: ["Squats", "Bodyweight Squats", "Goblet Squats", "Sumo Squat"] },
];
function migrate(s) {
  s.schemaVersion ??= 1;
  s.exercises ??= [];
  s.days ??= JSON.parse(JSON.stringify(SEED.days));
  s.workouts ??= [];
  s.settings ??= { units: "lbs", theme: "dark", gistId: "" };
  s.settings.units ??= "lbs";
  s.settings.theme ??= "dark";
  s.settings.gistId ??= "";
  s.settings.stepGoal ??= 10000;
  s.settings.stepReminder ??= false;
  s.settings.stepReminderHour ??= 19;   // 7 pm local
  s.settings.stepCalApple ??= null;     // "Apple Health says X…"
  s.settings.xpValues ??= {};           // XP a ring pays, by ring; a ring not listed pays the standard amount
  s.settings.share ??= {};              // what friends don't see: anything set to false under Goals > Friends
  delete s.settings.stepSource;
  if (!s.stepsKeyedByDayV2) {
    for (const rec of Object.values(s.health?.daily || {})) delete rec?.stepsRawToday;
    if (s.health?.data) { delete s.health.data.stepsToday; delete s.health.data.stepsRawToday; }
    s.stepsKeyedByDayV2 = true;
  }
  s.settings.stepCalActual ??= null;    // "…but I actually walked Y" → factor Y/X
  {
    const pos = (n) => +n > 0 ? +n : null, pair = { apple: pos(s.settings.stepCalApple), actual: pos(s.settings.stepCalActual) };
    const h = s.settings.stepCalHistory;
    if (!Array.isArray(h)) s.settings.stepCalHistory = (pair.apple && pair.actual) ? [{ from: "0000-00-00", ...pair }] : [];   // every day so far keeps today's factor
    else {
      const last = h[h.length - 1] || { apple: null, actual: null };
      if ((last.apple ?? null) !== pair.apple || (last.actual ?? null) !== pair.actual) h.push({ from: todayISO(), ...pair });
    }
  }
  s.settings.stepLongGoal ??= null;     // { target, start, end } — a step total between two dates
  s.settings.workoutGoalPerWeek ??= 4;
  s.profile = Object.assign(defaultProfile(), s.profile || {});
  s.profile.goals = Object.assign({ calories: null, protein: null }, s.profile.goals || {});
  s.nutrition ??= [];
  s.health ??= { lastFetch: null, data: null, lastError: null };
  s.health.daily ??= {};
  s.bodyweight ??= [];
  s.deletedWorkouts ??= {};
  s.goals ??= [];                // rep-count goals: { id, name, target, start, end, updatedAt, endedOn? }
  s.pastStepGoals ??= [];        // step goals that were ended: { id, target, start, end, endedOn, total, updatedAt }
  s.xpEarned ??= [];             // XP paid for closed rings: { id: "xp:<day>:<ring>", date, key, name, xp, updatedAt }
  s.xpSpent ??= [];              // XP spent on rewards: { id, rewardId, name, cost, date, at, updatedAt }
  s.rewards ??= [];              // what XP can buy, typed in by hand: { id, name, cost, updatedAt }
  s.deletedXp ??= {};            // id -> when a reward or an entry was removed
  s.xpSince ??= todayISO();      // XP is paid for this day and the ones after it
  s.tallies ??= [];              // what was done toward them: { id, goalId, date, n, at, updatedAt }
  s.deletedGoals ??= {};
  s.deletedTallies ??= {};
  s.cheers ??= {};               // how far each goal has already been cheered: { lvl, ring, best, at }
  if (!s.goalsSeeded) {          // first run with Goals: Jacob's three, counting from today to year end
    const today = todayISO();
    for (const g of REP_GOAL_SEEDS)
      if (!s.goals.some(x => x.id === g.id)) s.goals.push({ ...g, counts: [...g.counts], start: today, end: `${today.slice(0, 4)}-12-31`, updatedAt: 0 });
    s.goalsSeeded = true;
  }
  for (const g of s.goals)       // goals made before reps could come from workouts
    if (g.counts === undefined) g.counts = [...(REP_GOAL_SEEDS.find(x => x.id === g.id)?.counts || [])];
  s.lastModified ??= 0;
  s.seedHistoryLoaded ??= false;
  // Per-entry notes + per-workout health are optional; normalise old shapes
  s.workouts.forEach(w => { w.updatedAt ??= w.createdAt || 0; });
  // Seed templates if missing (first run after this feature shipped)
  if (!s.templates) s.templates = JSON.parse(JSON.stringify(DEFAULT_TEMPLATES));
  // Migrate old object-keyed templates → array shape
  if (s.templates && !Array.isArray(s.templates)) {
    s.templates = Object.entries(s.templates).map(([name, t]) => ({
      id: uid(),
      name,
      subtitle: t.subtitle || "",
      exercises: t.exercises || [],
    }));
  }

  // v1 → v2 template refresh: if a template still contains the EXACT original
  // v1 default exercise list, replace it with the v2 defaults (Jacob's actual
  // current routine). Untouched-only — customized templates are left alone.
  if (!s.templatesV2Applied) {
    s.templates = s.templates.map(t => {
      const v1 = V1_DEFAULT_TEMPLATE_EXERCISES[t.name];
      if (!v1) return t;
      const same = t.exercises.length === v1.length &&
        t.exercises.every((ex, i) => ex === v1[i]);
      if (!same) return t;
      const v2 = DEFAULT_TEMPLATES.find(x => x.name === t.name);
      if (!v2) return t;
      return { ...t, exercises: [...v2.exercises], subtitle: v2.subtitle };
    });
    s.templatesV2Applied = true;
  }

  // Default type on any legacy exercise entry
  s.exercises.forEach(e => { if (!e.type) e.type = "strength"; });

  if (!s.starter) {
    // Add any default templates that don't already exist by id (e.g. Cardio added later)
    DEFAULT_TEMPLATES.forEach(def => {
      if (!s.templates.find(t => t.id === def.id)) {
        s.templates.push(JSON.parse(JSON.stringify(def)));
      }
    });
    // Sync any new seed exercises into existing state (idempotent, name-matched)
    SEED.exercises.forEach(seedEx => {
      if (!s.exercises.find(e => exGroupKey(e.name) === exGroupKey(seedEx.name))) {
        s.exercises.push({ id: exSlugId(seedEx.name), type: "strength", ...seedEx });
      }
    });
    // Sync new seed day entries (e.g. Calf Raises added to Day 5)
    Object.keys(SEED.days).forEach(day => {
      s.days[day] = s.days[day] || [];
      SEED.days[day].forEach(name => {
        if (!s.days[day].some(n => n.toLowerCase() === name.toLowerCase())) {
          s.days[day].push(name);
        }
      });
    });
  }

  dedupeExercises(s);

  // One-time template refresh: rebuild each split from the exercises the user
  // ACTUALLY does — top 4 by session count within workouts carrying that
  // template's label (ties → most recently done, then total sets). Runs only
  // once there's real signal (≥8 completed workouts, ≥3 sessions per label) so
  // an empty install can never blank the templates; pads from the existing
  // template when history has fewer than 4 distinct exercises.
  if (!s.templatesTopFourApplied) {
    const completed = (s.workouts || []).filter(w => w.entries?.some(e => e.sets?.some(setHasData)));
    if (completed.length >= 8) {
      const byId = Object.fromEntries((s.exercises || []).map(e => [e.id, e]));
      for (const t of s.templates || []) {
        const sessions = completed.filter(w => (w.day || "") === t.name);
        if (sessions.length < 3) continue;
        const stats = new Map();
        for (const w of sessions) for (const e of w.entries || []) {
          if (!e.sets?.some(setHasData)) continue;
          const st = stats.get(e.exerciseId) || { count: 0, last: "", sets: 0 };
          st.count++; if (w.date > st.last) st.last = w.date;
          st.sets += e.sets.filter(setHasData).length;
          stats.set(e.exerciseId, st);
        }
        const isCardioTpl = exNameKey(t.name) === "cardio";
        const ranked = Array.from(stats.entries())
          .map(([id, st]) => ({ ex: byId[id], ...st }))
          .filter(r => r.ex)
          .filter(r => isCardioTpl ? exerciseType(r.ex) === "cardio" : exerciseType(r.ex) !== "cardio")
          .sort((x, y) => y.count - x.count || y.last.localeCompare(x.last) || y.sets - x.sets);
        if (!ranked.length) continue;
        const names = ranked.slice(0, 4).map(r => r.ex.name);
        for (const n of t.exercises || []) {
          if (names.length >= 4) break;
          if (!names.some(x => exGroupKey(x) === exGroupKey(n))) names.push(n);
        }
        if (JSON.stringify(names) !== JSON.stringify(t.exercises)) { t.exercises = names; t.updatedAt = Date.now(); }
      }
      s.templatesTopFourApplied = true;
    }
  }

  // Riding program (Sep 2026): two riding templates + the daily finisher, and a
  // weekly workout goal of 4. Added by id so a later rename/edit is never undone.
  if (!s.templatesRiderAdded) {
    for (const t of DEFAULT_TEMPLATES) {
      if (!["tpl-rider-core", "tpl-rider-legs"].includes(t.id)) continue;
      if (!s.templates.some(x => x.id === t.id || exNameKey(x.name) === exNameKey(t.name))) {
        s.templates.push(JSON.parse(JSON.stringify(t)));
      }
    }
    s.settings.workoutGoalPerWeek = 4;
    s.templatesRiderAdded = true;
  }

  // Sep 5: the finisher is part of the two riding days, not its own template,
  // and Cardio is just the walk.
  if (!s.templatesRiderV2) {
    s.templates = s.templates.filter(t => t.id !== "tpl-finisher");
    const legs = s.templates.find(t => t.id === "tpl-rider-legs");
    if (legs) {
      for (const n of ["Two-Point Hold", "Wall Sit"]) {
        if (!legs.exercises.some(x => exGroupKey(x) === exGroupKey(n))) legs.exercises.push(n);
      }
    }
    const cardio = s.templates.find(t => t.id === "tpl-cardio");
    if (cardio) { cardio.exercises = ["Incline Walk"]; cardio.subtitle = "Walk"; }
    s.templatesRiderV2 = true;
  }

  // Jacob's dictated template edits (Aug 26): Pull swaps the pushdown for Cable
  // Face Pull; Push adds Decline; Mix drops Hammer Curl + the mislabeled
  // "Standing Chest Press" in favor of Chest Press Machine + his top ab machine.
  // Explicit lists (not diffs) so it lands identically no matter what each
  // device's top-four pass computed. Runs once, after the top-four block.
  if (s.templatesTopFourApplied && !s.templatesUserEditAug2026) {
    const setT = (name, list) => {
      const t = (s.templates || []).find(x => x.name === name);
      if (t) { t.exercises = list; t.updatedAt = Date.now(); }
    };
    setT("Push", ["Bench Press", "Decline Chest Press - Barbell", "Overhead Military Press", "Dumbbell Side Lateral Raise", "Tricep Cable Pushdown"]);
    setT("Pull", ["Preacher Curl", "Row Machine", "Lat Pulldown", "Cable Face Pull"]);
    setT("Mix",  ["Row Machine", "Preacher Curl", "Chest Press Machine", "Arms UP AB Machine"]);
    s.templatesUserEditAug2026 = true;
  }

  // Add startTime/endTime to any workouts that predate the schema change
  s.workouts.forEach(w => {
    w.startTime ??= "";
    w.endTime ??= "";
  });

  // Seed history is disabled — new users see empty state until they sign in
  // and pull their real data from Firebase. seedHistoryLoaded is force-set so
  // this branch never runs regardless of what an old export contains.
  s.seedHistoryLoaded = true;

  // One-time fix: I originally seeded the imported sheet history with 2026 dates;
  // the spreadsheet's data was actually from 2025. Shift any workout dated to one of
  // the 11 original seed dates back by one year.
  if (!s.historyDatesFixed) {
    const badDates = new Set([
      "2026-04-13","2026-04-14","2026-04-16","2026-04-17",
      "2026-04-20","2026-04-21","2026-04-23","2026-04-24",
      "2026-04-27","2026-04-28","2026-05-01",
    ]);
    s.workouts.forEach(w => {
      if (badDates.has(w.date)) w.date = w.date.replace(/^2026/, "2025");
    });
    s.historyDatesFixed = true;
  }
  return s;
}

let state = loadState();
let activeWorkoutId = null;
lastSavedAt = Date.now();   // whatever we loaded is already on disk

/* ───────── Theme ───────── */
function applyTheme() {
  const t = state.settings.theme;
  if (t === "auto") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", t);
  }
}

/* ───────── Navigation ───────── */
function showView(name) {
  $$(".view").forEach(v => v.classList.toggle("active", v.id === `view-${name}`));
  $$(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  if (name === "today") renderToday();
  if (name === "history") renderHistory();
  if (name === "progress") renderProgress();
  if (name === "library") renderLibrary();
  if (name === "templates") renderTemplates();
  if (name === "health") renderHealth();
  if (name === "goals") { forgetFx("goals"); renderGoals(); if (goalsSeg === "friends") window.Friends?.open(); refreshSteps().then(renderGoalsIfIdle); scheduleCheers(900); }
  clearInterval(stepsTimer);
  stepsTimer = null;
  if (name === "steps") {
    forgetFx("steps");
    renderSteps();
    refreshSteps();
    stepsTimer = setInterval(() => { if (!document.hidden) refreshSteps(); }, 60 * 1000);
  }
  if (name === "settings") renderSettings();
}

/* ───────── Toast ───────── */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* ───────── Today view ───────── */
function ensureActiveWorkout() {
  // If we already have one in progress (saved with empty entries), reuse it.
  // Otherwise create a fresh transient one (only saved on "Save workout").
  if (activeWorkoutId) return getWorkout(activeWorkoutId);
  return null;
}
function getWorkout(id) { return state.workouts.find(w => w.id === id); }

function openTemplateChooser() {
  const grid = $("#template-grid");
  const tiles = [];
  state.templates.forEach(t => {
    const preview = t.exercises.slice(0, 3).join(" · ") + (t.exercises.length > 3 ? `  +${t.exercises.length - 3}` : "");
    tiles.push(`
      <button class="template-tile" data-template="${escapeHtml(t.id)}" style="--hue:${hueFor(t.name)}">
        <div class="tile-name">${escapeHtml(t.name)} <span class="tile-count">${t.exercises.length}</span></div>
        <div class="tile-sub">${escapeHtml(t.subtitle || "")}</div>
        <div class="tile-list">${escapeHtml(preview)}</div>
      </button>`);
  });
  tiles.push(`
    <button class="template-tile blank" data-template="">
      <div class="tile-name">Blank</div>
      <div class="tile-sub">Start with no exercises</div>
      <div class="tile-list">Add what you want as you go</div>
    </button>`);
  grid.innerHTML = tiles.join("");
  grid.querySelectorAll(".template-tile").forEach(el => {
    el.onclick = () => {
      closeTemplateChooser();
      startNewWorkout(el.dataset.template);
    };
  });
  $("#template-modal").classList.remove("hidden");
}
function closeTemplateChooser() {
  $("#template-modal").classList.add("hidden");
}

function startNewWorkout(templateId = "") {
  const tpl = templateId ? state.templates.find(t => t.id === templateId) : null;
  const w = {
    id: uid(),
    date: todayISO(),
    day: tpl ? tpl.name : "",
    startTime: nowHHMM(),
    endTime: "",
    notes: "",
    entries: [],
    createdAt: Date.now(),
  };
  state.workouts.push(w);
  activeWorkoutId = w.id;
  if (tpl) {
    tpl.exercises.forEach(name => {
      const ex = findOrCreateExercise(name);
      addEntry(ex.id);
    });
  }
  saveState();
  resetInactivityTimer();
  renderToday();
}

function findOrCreateExercise(name) {
  const norm = exGroupKey(name);
  let ex = state.exercises.find(e => exGroupKey(e.name) === norm);
  if (!ex) {
    ex = { id: uid(), name: String(name).trim(), defaultSets: 3, defaultRepRange: "", days: [], updatedAt: Date.now() };
    state.exercises.push(ex);
  }
  return ex;
}

function addEntry(exerciseId) {
  const w = getWorkout(activeWorkoutId);
  if (!w) return;
  const ex = state.exercises.find(e => e.id === exerciseId);
  const type = exerciseType(ex);
  const n = type === "cardio" ? 1 : (ex?.defaultSets ?? 3);
  const sets = [];
  for (let i = 0; i < n; i++) sets.push(blankSet(type));
  w.entries.push({ exerciseId, sets, note: "" });
  saveState();
}

// Record a deletion so a device that was offline can't bring the workout back on merge.
function deleteWorkout(id) {
  state.workouts = state.workouts.filter(w => w.id !== id);
  state.deletedWorkouts = state.deletedWorkouts || {};
  state.deletedWorkouts[id] = Date.now();
  if (activeWorkoutId === id) activeWorkoutId = null;
  saveState();
}

function discardWorkout() {
  if (!activeWorkoutId) return;
  if (!confirm("Discard this workout? Nothing will be saved.")) return;
  deleteWorkout(activeWorkoutId);
  renderToday();
  toast("Workout discarded");
}

// Drop empty trailing sets (keep at least one per entry) before a workout is closed out.
function trimEmptySets(w) {
  w.entries.forEach(e => { e.sets = e.sets.filter((s, i) => i === 0 || setHasData(s)); });
}
function workoutHasData(w) {
  return w.entries.some(e => e.sets.some(setHasData));
}

// Finalize current workout silently — used by end-time auto-save and the inactivity timer.
function autoFinalize(toastMsg = "Workout saved") {
  const w = getWorkout(activeWorkoutId);
  if (!w) return;
  trimEmptySets(w);
  attachDailyContext(w);
  saveState();
  const finishedId = activeWorkoutId;
  activeWorkoutId = null;
  clearInactivityTimer();
  renderToday();
  refreshSteps();
  toast(toastMsg);
  attachWatchData(finishedId, { silent: false });
}

// Native only: pull heart-rate / calories / the Watch's own workout record for
// the workout's start→end window and store it on the workout. No-op on the web.
async function attachWatchData(workoutId, { silent = true } = {}) {
  const api = window.WorkoutNativeHealth;
  if (!api?.isNative || !api.enrichWorkout) return null;
  const w = getWorkout(workoutId);
  if (!w || !w.startTime || !w.endTime) return null;
  try {
    const h = await api.enrichWorkout({ date: w.date, startTime: w.startTime, endTime: w.endTime });
    if (!h) { if (!silent) toast("No Watch data found for that window"); return null; }
    w.health = h;
    w.updatedAt = Date.now();
    saveState();
    if (!silent) {
      const bits = [];
      if (h.avgHR) bits.push(`avg ${h.avgHR} bpm`);
      if (h.maxHR) bits.push(`max ${h.maxHR}`);
      if (h.activeKcal) bits.push(`${fmt(h.activeKcal)} kcal`);
      toast(bits.length ? `Watch: ${bits.join(" · ")}` : "Watch data attached");
    }
    if (document.querySelector("#view-history.active")) renderHistory();
    return h;
  } catch (e) {
    console.warn("[watch] enrich failed:", e?.message || e);
    if (!silent) toast("Couldn't read Watch data");
    return null;
  }
}

// Inactivity auto-save: if a workout is open and nothing happens for 1 hour, finalize it.
let inactivityTimer = null;
const INACTIVITY_MS = 60 * 60 * 1000;
function resetInactivityTimer() {
  clearInactivityTimer();
  if (!activeWorkoutId) return;
  inactivityTimer = setTimeout(() => {
    const w = getWorkout(activeWorkoutId);
    if (!w) return;
    if (!workoutHasData(w)) return; // don't auto-save an empty workout
    if (!w.endTime) w.endTime = nowHHMM();
    autoFinalize("Auto-saved after 1 hour idle");
  }, INACTIVITY_MS);
}
function clearInactivityTimer() {
  if (inactivityTimer) { clearTimeout(inactivityTimer); inactivityTimer = null; }
}

function finishWorkout() {
  const w = getWorkout(activeWorkoutId);
  if (!w) return;
  // Auto-fill end time if user didn't manually set it
  if (!w.endTime) w.endTime = nowHHMM();
  trimEmptySets(w);
  attachDailyContext(w);
  if (!workoutHasData(w)) {
    if (!confirm("This workout has no logged sets. Save anyway?")) return;
  }
  saveState();
  const finishedId = activeWorkoutId;
  activeWorkoutId = null;
  clearInactivityTimer();
  renderToday();
  refreshSteps();
  toast("Workout saved");
  showView("history");
  attachWatchData(finishedId, { silent: false });
}

// Duration readout: fixed once ended, live (elapsed since start) while in progress.
function renderDuration(w) {
  const el = $("#workout-duration");
  if (!el || !w) return;
  if (w.startTime && !w.endTime) {
    const mins = durationMinutes(w.startTime, nowHHMM());
    el.textContent = mins > 0 ? `${durationLabel(w.startTime, nowHHMM())} · live` : "Just started";
    el.classList.add("live");
  } else {
    el.textContent = durationLabel(w.startTime, w.endTime);
    el.classList.remove("live");
  }
}

const mmss = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.round(s || 0) % 60).padStart(2, "0")}`;

// ── Supersets ──────────────────────────────────────────────────────────────
// Entries carry a group id and stay adjacent. Each exercise keeps its own sets,
// history and records, so a superset counts every exercise in it individually.
const newSupersetId = () => "ss" + Math.random().toString(36).slice(2, 7);

function toggleSuperset(idx) {
  const w = getWorkout(activeWorkoutId);
  if (!w || idx < 1) return;
  const cur = w.entries[idx], prev = w.entries[idx - 1];
  if (cur.ss && cur.ss === prev.ss) {
    const gid = cur.ss;
    const rest = w.entries.filter((e, i) => i >= idx && e.ss === gid);
    if (rest.length > 1) { const ng = newSupersetId(); rest.forEach(e => { e.ss = ng; }); }
    else rest.forEach(e => { delete e.ss; });
  } else {
    const gid = prev.ss || newSupersetId();
    prev.ss = gid;
    cur.ss = gid;
  }
  cleanupSupersets(w);
  saveState();
  renderToday();
}

// A group needs at least two exercises; drop rest logs for groups that are gone.
function cleanupSupersets(w) {
  const counts = {};
  w.entries.forEach(e => { if (e.ss) counts[e.ss] = (counts[e.ss] || 0) + 1; });
  w.entries.forEach(e => { if (e.ss && counts[e.ss] < 2) delete e.ss; });
  if (w.rests) for (const gid of Object.keys(w.rests)) if (!(counts[gid] > 1)) delete w.rests[gid];
}

let restTimer = null;
const restTickers = [];

function renderRestBar(w, gid) {
  const wrap = document.createElement("div");
  wrap.className = "ss-rest";
  w.rests = w.rests || {};
  const r = (w.rests[gid] = w.rests[gid] || { log: [], startedAt: null });
  const draw = () => {
    const running = r.startedAt ? Math.max(0, Math.round((Date.now() - r.startedAt) / 1000)) : 0;
    const last = r.log.length ? r.log[r.log.length - 1] : null;
    const avg = r.log.length ? Math.round(r.log.reduce((x, y) => x + y, 0) / r.log.length) : null;
    wrap.innerHTML = `
      <button class="btn btn-secondary btn-rest${r.startedAt ? " running" : ""}">${r.startedAt ? `${mmss(running)} · Done` : "Rest"}</button>
      <span class="ss-rest-log">${r.log.length ? `${r.log.length} round${r.log.length > 1 ? "s" : ""} · last ${mmss(last)}${r.log.length > 1 ? ` · avg ${mmss(avg)}` : ""}` : ""}</span>`;
    wrap.querySelector(".btn-rest").onclick = () => {
      if (r.startedAt) { r.log.push(Math.max(1, Math.round((Date.now() - r.startedAt) / 1000))); r.startedAt = null; }
      else r.startedAt = Date.now();
      saveState();
      draw();
    };
  };
  draw();
  restTickers.push(draw);
  return wrap;
}

function renderToday() {
  $("#today-date").textContent = new Date().toLocaleDateString(undefined,
    {weekday:"long", month:"long", day:"numeric"});

  const w = ensureActiveWorkout();
  if (!w) {
    $("#active-workout").classList.add("hidden");
    $("#no-workout").classList.remove("hidden");
    return;
  }
  $("#no-workout").classList.add("hidden");
  $("#active-workout").classList.remove("hidden");

  $("#active-workout-label").textContent = w.day ? w.day : "Workout";
  $("#workout-date").value = w.date;
  $("#workout-start").value = w.startTime || "";
  $("#workout-end").value = w.endTime || "";
  $("#workout-notes").value = w.notes || "";
  renderDuration(w);

  const entries = $("#entries");
  entries.innerHTML = "";
  restTickers.length = 0;
  let i = 0;
  while (i < w.entries.length) {
    const gid = w.entries[i].ss;
    if (gid && w.entries[i + 1]?.ss === gid) {
      const group = document.createElement("div");
      group.className = "superset";
      group.innerHTML = `<div class="ss-head"><span class="ss-tag">Superset</span></div>`;
      while (i < w.entries.length && w.entries[i].ss === gid) {
        group.appendChild(renderEntry(w.entries[i], i));
        i++;
      }
      group.appendChild(renderRestBar(w, gid));
      entries.appendChild(group);
    } else {
      entries.appendChild(renderEntry(w.entries[i], i));
      i++;
    }
  }
  if (restTimer) clearInterval(restTimer);
  restTimer = setInterval(() => {
    const cur = getWorkout(activeWorkoutId);
    if (!cur) { clearInterval(restTimer); restTimer = null; return; }
    if (Object.values(cur.rests || {}).some(r => r.startedAt)) restTickers.forEach(fn => fn());
  }, 1000);
}

function renderEntry(entry, idx) {
  const ex = state.exercises.find(e => e.id === entry.exerciseId);
  if (!ex) return document.createElement("div");
  const w = getWorkout(activeWorkoutId);

  // Most recent previous session that logged this exercise — for the "Prev" column
  const prevSession = state.workouts
    .filter(x => x.id !== w.id && x.entries.some(e => e.exerciseId === ex.id))
    .sort((a,b) => b.date.localeCompare(a.date))[0];
  const prevSets = prevSession?.entries.find(e => e.exerciseId === ex.id)?.sets ?? [];

  const type = exerciseType(ex);
  normalizeEntrySets(entry, type);
  const div = type === "cardio"
    ? renderCardioEntry(entry, idx, ex, prevSets, w)
    : renderSetEntry(entry, idx, ex, prevSets, w, type);

  // Per-exercise note (plain text, saved with the workout)
  const noteWrap = document.createElement("div");
  noteWrap.className = "entry-note";
  noteWrap.innerHTML = `<input type="text" class="inp-note" placeholder="Note" value="${escapeHtml(entry.note || "")}" autocapitalize="sentences">`;
  noteWrap.querySelector(".inp-note").addEventListener("input", e => { entry.note = e.target.value; saveState(); });
  div.appendChild(noteWrap);

  // Link with the exercise above into a superset (or unlink)
  const actions = div.querySelector(".entry-actions");
  if (idx > 0 && actions) {
    const linked = !!entry.ss && entry.ss === w.entries[idx - 1].ss;
    const btn = document.createElement("button");
    btn.className = "icon-btn btn-superset" + (linked ? " on" : "");
    btn.setAttribute("aria-label", linked ? "Unlink from superset" : "Superset with the exercise above");
    btn.title = linked ? "Unlink from superset" : "Superset with the exercise above";
    btn.innerHTML = ICON.link;
    btn.onclick = () => toggleSuperset(idx);
    actions.insertBefore(btn, actions.firstChild);
  }
  return div;
}

// Column layout per set-based type. Cardio has its own renderer.
const SET_COLUMNS = {
  strength:   () => [{ key: "load", label: state.settings.units }, { key: "reps", label: "Reps" }],
  bodyweight: () => [{ key: "reps", label: "Reps" }, { key: "load", label: `+${state.settings.units}`, placeholder: "+0" }],
  timed:      () => [{ key: "seconds", label: "Sec" }, { key: "load", label: `+${state.settings.units}`, placeholder: "+0" }],
};
function prevLabel(type, s) {
  if (!s || !setHasData(s)) return "—";
  if (type === "strength")   return `${parseNum(s.load)}×${parseNum(s.reps)}`;
  if (type === "bodyweight") return `${parseNum(s.reps)}${parseNum(s.load) ? `+${parseNum(s.load)}` : ""}`;
  if (type === "timed")      return `${parseNum(s.seconds)}s${parseNum(s.load) ? `+${parseNum(s.load)}` : ""}`;
  return "—";
}

function renderSetEntry(entry, idx, ex, prevSets, w, type) {
  const div = document.createElement("div");
  div.className = `entry entry-${type}`;
  div.dataset.idx = idx;
  const cols = SET_COLUMNS[type]();

  const setRows = entry.sets.map((s, si) => `
      <tr>
        <td class="set-num">${si+1}</td>
        ${cols.map(c => `<td><input class="inp-set" data-key="${c.key}" type="number" inputmode="decimal" step="any" min="0" value="${s[c.key] ?? ""}" placeholder="${c.placeholder || c.label}"></td>`).join("")}
        <td class="col-prev">${prevLabel(type, prevSets[si])}</td>
        <td class="col-actions"><button class="icon-btn danger btn-remove-set" aria-label="Remove set">×</button></td>
      </tr>`).join("");

  const sub = [`${ex.defaultSets || entry.sets.length} sets`, ex.defaultRepRange].filter(Boolean).join(" · ");
  const typeTag = type === "strength" ? "" : `<span class="type-tag ${type}">${EXERCISE_TYPES[type].label}</span>`;
  const stats = type === "strength"
    ? `<span>Vol <strong class="stat-vol">0</strong></span><span>e1RM <strong class="stat-1rm">0</strong></span>`
    : type === "bodyweight"
      ? `<span>Reps <strong class="stat-total">0</strong></span><span class="stat-bw"></span>`
      : `<span>Total <strong class="stat-total">0s</strong></span>`;

  div.innerHTML = `
    <div class="entry-head">
      <div>
        <div class="entry-name">${escapeHtml(ex.name)}${typeTag}</div>
        <div class="entry-sub">${escapeHtml(sub)}</div>
      </div>
      <div class="entry-actions">
        <button class="icon-btn btn-edit-exercise" aria-label="Edit exercise" title="Type, sets, rep range">${ICON.edit}</button>
        <button class="icon-btn btn-add-set" aria-label="Add set">+</button>
        <button class="icon-btn danger btn-remove-entry" aria-label="Remove exercise">${ICON.trash}</button>
      </div>
    </div>
    <table class="sets-table">
      <thead><tr><th>#</th>${cols.map(c => `<th>${c.label}</th>`).join("")}<th>Prev</th><th></th></tr></thead>
      <tbody>${setRows}</tbody>
    </table>
    <div class="entry-footer"><div class="entry-stats">${stats}<span class="stat-delta"></span></div></div>
  `;

  div.querySelector(".btn-edit-exercise").onclick = () => openExerciseEditor(ex.id, renderToday);
  div.querySelector(".btn-add-set").onclick = () => { entry.sets.push(blankSet(type)); saveState(); renderToday(); };
  div.querySelector(".btn-remove-entry").onclick = () => { w.entries.splice(idx, 1); cleanupSupersets(w); saveState(); renderToday(); };
  div.querySelectorAll(".btn-remove-set").forEach((btn, si) => {
    btn.onclick = () => {
      entry.sets.splice(si, 1);
      if (entry.sets.length === 0) entry.sets.push(blankSet(type));
      saveState(); renderToday();
    };
  });
  div.querySelectorAll("tbody tr").forEach((tr, si) => {
    tr.querySelectorAll(".inp-set").forEach(inp => {
      inp.addEventListener("input", () => { entry.sets[si][inp.dataset.key] = inp.value; saveState(); updateEntryStats(div, entry, prevSets, type); });
    });
  });

  updateEntryStats(div, entry, prevSets, type);
  return div;
}

function renderCardioEntry(entry, idx, ex, prevSets, w) {
  const div = document.createElement("div");
  div.className = "entry entry-cardio";
  div.dataset.idx = idx;
  if (entry.sets.length === 0) entry.sets.push(blankSet("cardio"));

  const prevBits = [];
  const pd = prevSets.reduce((a, s) => a + parseNum(s.duration), 0);
  const pm = prevSets.reduce((a, s) => a + parseNum(s.distance), 0);
  if (pd) prevBits.push(`${fmt(pd, 2)} min`);
  if (pm) prevBits.push(`${fmt(pm, 2)} mi`);
  const prevLabelText = prevBits.length ? `Last time: ${prevBits.join(" · ")}` : "";

  const rows = entry.sets.map((s, si) => `
      <div class="cardio-row" data-si="${si}">
        <div class="cardio-row-num">${entry.sets.length > 1 ? si + 1 : ""}</div>
        <label><span class="label">Min</span><input class="inp-cardio" data-key="duration" type="number" inputmode="decimal" step="any" min="0" value="${s.duration ?? ""}" placeholder="min"></label>
        <label><span class="label">Miles</span><input class="inp-cardio" data-key="distance" type="number" inputmode="decimal" step="any" min="0" value="${s.distance ?? ""}" placeholder="mi"></label>
        <label><span class="label">Avg HR</span><input class="inp-cardio" data-key="avgHR" type="number" inputmode="decimal" step="any" min="0" value="${s.avgHR ?? ""}" placeholder="bpm"></label>
        <button class="icon-btn danger btn-remove-set" aria-label="Remove interval">×</button>
      </div>`).join("");

  div.innerHTML = `
    <div class="entry-head">
      <div>
        <div class="entry-name">${escapeHtml(ex.name)}<span class="type-tag cardio">Cardio</span></div>
        <div class="entry-sub">${escapeHtml(prevLabelText)}</div>
      </div>
      <div class="entry-actions">
        <button class="icon-btn btn-edit-exercise" aria-label="Edit exercise">${ICON.edit}</button>
        <button class="icon-btn btn-add-set" aria-label="Add interval" title="Add interval">+</button>
        <button class="icon-btn danger btn-remove-entry" aria-label="Remove exercise">${ICON.trash}</button>
      </div>
    </div>
    <div class="cardio-rows">${rows}</div>
    <div class="entry-footer">
      <div class="entry-stats">
        <span>Total <strong class="stat-cardio-total">—</strong></span>
        <span class="stat-cardio-pace"></span>
        <span class="stat-delta"></span>
      </div>
    </div>
  `;

  div.querySelector(".btn-edit-exercise").onclick = () => openExerciseEditor(ex.id, renderToday);
  div.querySelector(".btn-add-set").onclick = () => { entry.sets.push(blankSet("cardio")); saveState(); renderToday(); };
  div.querySelector(".btn-remove-entry").onclick = () => { w.entries.splice(idx, 1); cleanupSupersets(w); saveState(); renderToday(); };
  div.querySelectorAll(".btn-remove-set").forEach((btn, si) => {
    btn.onclick = () => {
      entry.sets.splice(si, 1);
      if (entry.sets.length === 0) entry.sets.push(blankSet("cardio"));
      saveState(); renderToday();
    };
  });
  div.querySelectorAll(".cardio-row").forEach((row, si) => {
    row.querySelectorAll(".inp-cardio").forEach(inp => {
      inp.addEventListener("input", () => { entry.sets[si][inp.dataset.key] = inp.value; saveState(); updateCardioStats(div, entry, prevSets); });
    });
  });

  updateCardioStats(div, entry, prevSets);
  return div;
}

function updateCardioStats(div, entry, prevSets) {
  const dur = entry.sets.reduce((a, s) => a + parseNum(s.duration), 0);
  const dist = entry.sets.reduce((a, s) => a + parseNum(s.distance), 0);
  const bits = [];
  if (dur) bits.push(`${fmt(dur, 2)} min`);
  if (dist) bits.push(`${fmt(dist, 2)} mi`);
  div.querySelector(".stat-cardio-total").textContent = bits.length ? bits.join(" · ") : "—";
  const paceEl = div.querySelector(".stat-cardio-pace");
  if (dur > 0 && dist > 0) {
    const paceMin = dur / dist, m = Math.floor(paceMin), s = Math.round((paceMin - m) * 60);
    paceEl.innerHTML = `Pace <strong>${m}:${String(s).padStart(2,"0")}/mi</strong>`;
  } else paceEl.textContent = "";
  const delta = div.querySelector(".stat-delta");
  const prevDur = prevSets.reduce((a, s) => a + parseNum(s.duration), 0);
  if (prevDur > 0 && dur > 0) {
    const diff = dur - prevDur;
    if (Math.abs(diff) < 0.005) delta.textContent = "= same";
    else if (diff > 0) delta.innerHTML = `<span class="delta-up">▲ +${fmt(diff, 2)} min</span>`;
    else delta.innerHTML = `<span class="delta-down">▼ ${fmt(diff, 2)} min</span>`;
  } else delta.textContent = "";
}

function updateEntryStats(div, entry, prevSets, type = "strength") {
  const delta = div.querySelector(".stat-delta");
  const showDelta = (cur, prev, unit = "") => {
    if (!(prev > 0 && cur > 0)) { delta.textContent = ""; return; }
    const diff = cur - prev;
    if (Math.abs(diff) < 0.001) delta.textContent = "= same";
    else if (diff > 0) delta.innerHTML = `<span class="delta-up">▲ +${fmt(diff, unit ? 2 : 0)}${unit}</span>`;
    else delta.innerHTML = `<span class="delta-down">▼ ${fmt(diff, unit ? 2 : 0)}${unit}</span>`;
  };
  if (type === "bodyweight") {
    const w = getWorkout(activeWorkoutId);
    const date = w?.date || todayISO();
    const bw = bodyweightOn(date);
    const cur = entry.sets.reduce((a, s) => a + parseNum(s.reps), 0);
    const prev = prevSets.reduce((a, s) => a + parseNum(s.reps), 0);
    const topAdded = Math.max(0, ...entry.sets.map(s => parseNum(s.load)));
    let best = 0;
    entry.sets.forEach(s => { if (setHasData(s)) best = Math.max(best, oneRM(effectiveLoad(s, date), parseNum(s.reps))); });
    div.querySelector(".stat-total").textContent = fmt(cur, 2) + (topAdded ? ` · +${topAdded}` : "");
    const bwEl = div.querySelector(".stat-bw");
    if (bwEl) bwEl.innerHTML = bw
      ? `<button class="bw-chip" title="Tap to log today's body weight">BW <strong>${fmt(bw.lbs, 2)}</strong>${bw.source === "profile" ? "<em>profile</em>" : ""}</button> · total <strong>${fmt(bw.lbs + topAdded, 2)}</strong>${best ? ` · e1RM <strong>${fmt(best)}</strong>` : ""}`
      : `<button class="bw-chip">Set body weight</button>`;
    const chip = div.querySelector(".bw-chip");
    if (chip) chip.onclick = () => {
      const v = prompt(`Body weight on ${prettyDate(date)} (${state.settings.units})`, bw ? String(bw.lbs) : "");
      if (v != null && logBodyweight(v, date)) { toast("Body weight logged"); renderToday(); }
    };
    showDelta(cur, prev, " reps"); return;
  }
  if (type === "timed") {
    const cur = entry.sets.reduce((a, s) => a + parseNum(s.seconds), 0);
    const prev = prevSets.reduce((a, s) => a + parseNum(s.seconds), 0);
    const topAdded = Math.max(0, ...entry.sets.map(s => parseNum(s.load)));
    div.querySelector(".stat-total").textContent = `${fmt(cur, 2)}s` + (topAdded ? ` · +${topAdded}` : "");
    showDelta(cur, prev, "s"); return;
  }
  let vol = 0, best1rm = 0;
  entry.sets.forEach(s => {
    vol += setVolume(s.load, s.reps);
    const r = oneRM(parseNum(s.load), parseNum(s.reps));
    if (r > best1rm) best1rm = r;
  });
  const prevVol = prevSets.reduce((a, s) => a + setVolume(s.load, s.reps), 0);
  div.querySelector(".stat-vol").textContent = fmt(vol);
  div.querySelector(".stat-1rm").textContent = fmt(best1rm, 1);
  showDelta(vol, prevVol);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

/* ───────── Exercise picker ───────── */
function openPicker(onPick) {
  const modal = $("#picker-modal");
  const list = $("#picker-list");
  const search = $("#picker-search");
  search.value = "";

  function renderList() {
    const q = search.value.trim().toLowerCase();
    const matches = state.exercises
      .filter(e => !q || e.name.toLowerCase().includes(q))
      .sort((a,b) => a.name.localeCompare(b.name));
    list.innerHTML = matches.map(e => `
      <div class="picker-item" data-id="${e.id}">
        <div>
          <div>${escapeHtml(e.name)}</div>
          <div class="picker-item-meta">${e.defaultSets}×${escapeHtml(e.defaultRepRange || "?")}${e.days?.length ? ` · ${escapeHtml(e.days.join(", "))}` : ""}</div>
        </div>
      </div>`).join("");
    list.querySelectorAll(".picker-item").forEach(el => {
      el.onclick = () => { onPick(el.dataset.id); closePicker(); };
    });
    // Offer to create when there's no exact match — with a type choice
    const exact = state.exercises.some(e => e.name.toLowerCase() === q);
    const createRow = $("#picker-create-row");
    if (q && !exact) {
      createRow.classList.remove("hidden");
      $("#picker-create-name").textContent = search.value.trim();
    } else {
      createRow.classList.add("hidden");
    }
  }
  $$("#picker-create-row .type-choice").forEach(btn => {
    btn.onclick = () => {
      const type = btn.dataset.type;
      const ex = { id: uid(), name: search.value.trim(), type, defaultSets: type === "cardio" ? 1 : 3, defaultRepRange: "", days: [], updatedAt: Date.now() };
      state.exercises.push(ex);
      saveState();
      onPick(ex.id);
      closePicker();
    };
  });
  search.oninput = renderList;
  renderList();
  modal.classList.remove("hidden");
  setTimeout(() => search.focus(), 100);
}
function closePicker() { $("#picker-modal").classList.add("hidden"); }

/* ───────── History view ───────── */
// Human-readable set summary for a history row, per exercise type.
function setsSummary(type, sets, date) {
  const logged = sets.filter(setHasData);
  if (!logged.length) return "";
  switch (type) {
    case "cardio": {
      const dur = logged.reduce((a, s) => a + parseNum(s.duration), 0);
      const dist = logged.reduce((a, s) => a + parseNum(s.distance), 0);
      const hr = logged.map(s => parseNum(s.avgHR)).filter(Boolean);
      const bits = [];
      if (dur) bits.push(`${fmt(dur, 2)} min`);
      if (dist) bits.push(`${fmt(dist, 2)} mi`);
      if (hr.length) bits.push(`${fmt(hr.reduce((a, b) => a + b, 0) / hr.length, 1)} bpm`);
      if (logged.length > 1) bits.push(`${logged.length} intervals`);
      return bits.join(" · ");
    }
    case "timed":      return logged.map(s => `${parseNum(s.seconds)}s${parseNum(s.load) ? ` +${parseNum(s.load)}` : ""}`).join("  ·  ");
    case "bodyweight": {
      const bw = date ? bodyweightOn(date) : null;
      return logged.map(s => `${parseNum(s.reps)}${parseNum(s.load) ? `+${parseNum(s.load)}` : ""}`).join("  ·  ") + " reps" + (bw ? ` @ BW ${fmt(bw.lbs, 0)}` : "");
    }
    default:           return logged.map(s => `${parseNum(s.load)}×${parseNum(s.reps)}`).join("  ·  ");
  }
}

// "traditionalStrengthTraining" → "Traditional Strength Training"
function humanizeWorkoutType(t) {
  if (!t) return "Workout";
  return String(t).replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, ch => ch.toUpperCase());
}

// Template → accent hue so cards are visually scannable (stable per name).
function hueFor(name) {
  const fixed = { push: 214, pull: 268, legs: 152, mix: 32, cardio: 6 };
  const k = String(name || "").trim().toLowerCase();
  if (fixed[k] != null) return fixed[k];
  let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

function renderHistory() {
  const list = $("#history-list");
  const filter = $("#history-filter");

  if (filter.options.length < 2) {
    state.exercises.slice().sort((a,b)=>a.name.localeCompare(b.name)).forEach(e => {
      const opt = document.createElement("option");
      opt.value = e.id; opt.textContent = e.name;
      filter.appendChild(opt);
    });
    filter.onchange = renderHistory;
  }

  const filterId = filter.value;
  const items = state.workouts
    .filter(w => w.id !== activeWorkoutId)
    .filter(w => !filterId || w.entries.some(e => e.exerciseId === filterId))
    .sort((a,b) => (b.date + (b.createdAt || 0)).localeCompare(a.date + (a.createdAt || 0)));

  if (items.length === 0) {
    list.innerHTML = `<div class="empty-card"><div class="empty-art">${ICON.clock}</div><h2>No workouts yet</h2><p>Start one from the Today tab. It'll show up here with volume, time, and Watch data.</p></div>`;
    return;
  }

  const native = isNativeApp();
  list.innerHTML = items.map(w => {
    const s = workoutStats(w);
    const exLine = (e) => {
      const ex = state.exercises.find(x => x.id === e.exerciseId);
      const type = exerciseType(ex);
      const txt = setsSummary(type, e.sets, w.date);
      return `<div class="history-exercise">
        <div class="history-exercise-name">${escapeHtml(ex?.name || "Unknown")}${type !== "strength" ? `<span class="type-tag ${type}">${EXERCISE_TYPES[type].label}</span>` : ""}</div>
        <div class="history-sets">${escapeHtml(txt) || "(no sets)"}</div>
        ${e.note ? `<div class="history-note">${escapeHtml(e.note)}</div>` : ""}
      </div>`;
    };
    const parts = [];
    for (let di = 0; di < w.entries.length; ) {
      const gid = w.entries[di].ss;
      if (gid && w.entries[di + 1]?.ss === gid) {
        const group = [];
        while (di < w.entries.length && w.entries[di].ss === gid) { group.push(w.entries[di]); di++; }
        const rests = w.rests?.[gid]?.log || [];
        const avg = rests.length ? Math.round(rests.reduce((x, y) => x + y, 0) / rests.length) : null;
        parts.push(`<div class="history-superset"><div class="history-ss-head"><span class="ss-tag">Superset</span>${avg != null ? `<span class="muted small">rest ${mmss(avg)} avg</span>` : ""}</div>${group.map(exLine).join("")}</div>`);
      } else {
        parts.push(exLine(w.entries[di])); di++;
      }
    }
    const detail = parts.join("");

    const timeBits = [];
    if (w.startTime && w.endTime) timeBits.push(`${w.startTime}–${w.endTime} · ${durationLabel(w.startTime, w.endTime)}`);
    else if (w.startTime) timeBits.push(`started ${w.startTime}`);
    const sleepH = w.health?.sleepHours ?? healthFor(w.date)?.sleepHours;
    const sleepSc = w.health?.sleepScore ?? sleepScoreFor(w.date);
    if (sleepH != null) timeBits.push(`☾ ${(+sleepH).toFixed(1)}h${sleepSc != null ? ` · ${sleepSc}` : ""}`);
    const subLine = [w.day, ...timeBits].filter(Boolean).map(escapeHtml).join("  ·  ");

    const stats = [];
    if (s.volume) stats.push(`<span>Volume <strong>${fmt(s.volume)}</strong> ${state.settings.units}</span>`);
    if (s.sets) stats.push(`<span>Sets <strong>${s.sets}</strong></span>`);
    if (s.cardioMin) stats.push(`<span>Cardio <strong>${fmt(s.cardioMin, 2)}</strong> min${s.cardioMi ? ` · <strong>${fmt(s.cardioMi, 2)}</strong> mi` : ""}</span>`);
    stats.push(`<span>Exercises <strong>${w.entries.length}</strong></span>`);

    const h = w.health;
    const watchLine = h ? `<div class="history-watch">
        ${ICON.watch}
        ${h.avgHR ? `<span class="hr">${ICON.heart} <strong>${h.avgHR}</strong> avg${h.maxHR ? ` · <strong>${h.maxHR}</strong> max` : ""}</span>` : ""}
        ${h.activeKcal ? `<span class="kcal">${ICON.flame} <strong>${fmt(h.activeKcal)}</strong> kcal</span>` : ""}
        ${h.hkWorkout ? `<span class="muted">${escapeHtml(humanizeWorkoutType(h.hkWorkout.type))}${h.hkWorkout.durationMin ? ` · ${h.hkWorkout.durationMin} min` : ""} on Watch</span>` : ""}
      </div>` : "";
    const watchBtn = native && w.startTime && w.endTime
      ? `<button class="btn btn-ghost small btn-pull-watch">${ICON.watch} ${h ? "Refresh Watch data" : "Pull Watch data"}</button>` : "";

    return `
      <div class="history-item" data-id="${w.id}" style="--hue:${hueFor(w.day)}">
        <div class="history-item-head">
          <div>
            <div class="history-item-date">${prettyDate(w.date)}</div>
            <div class="history-item-day">${subLine}</div>
          </div>
          <div class="history-item-actions">
            <button class="icon-btn btn-edit-workout" aria-label="Edit">${ICON.edit}</button>
            <button class="icon-btn danger btn-del-workout" aria-label="Delete">${ICON.trash}</button>
          </div>
        </div>
        <div class="history-item-stats">${stats.join("")}</div>
        ${watchLine}
        ${w.notes ? `<div class="history-notes">${escapeHtml(w.notes)}</div>` : ""}
        <div class="history-detail">${detail}${watchBtn}</div>
      </div>`;
  }).join("");

  list.querySelectorAll(".history-item").forEach(el => {
    el.onclick = (e) => {
      if (e.target.closest("button")) return;
      el.classList.toggle("open");
    };
    el.querySelector(".btn-edit-workout").onclick = (e) => {
      e.stopPropagation();
      activeWorkoutId = el.dataset.id;
      resetInactivityTimer();
      showView("today");
    };
    el.querySelector(".btn-del-workout").onclick = (e) => {
      e.stopPropagation();
      if (!confirm("Delete this workout?")) return;
      deleteWorkout(el.dataset.id);
      renderHistory();
      toast("Deleted");
    };
    const pull = el.querySelector(".btn-pull-watch");
    if (pull) pull.onclick = async (e) => {
      e.stopPropagation();
      pull.disabled = true; pull.textContent = "Reading Watch…";
      await attachWatchData(el.dataset.id, { silent: false });
      pull.disabled = false;
      renderHistory();
      list.querySelector(`.history-item[data-id="${el.dataset.id}"]`)?.classList.add("open");
    };
  });
}

/* ───────── Progress view ───────── */
let chartExerciseVolume, chartExercise1rm;
let splitCharts = [];
let progressSeg = "overview";

function renderProgress() {
  const ex = $("#progress-exercise");
  if (ex.options.length === 0) {
    state.exercises.slice().sort((a,b)=>a.name.localeCompare(b.name)).forEach(e => {
      const opt = document.createElement("option"); opt.value = e.id; opt.textContent = e.name;
      ex.appendChild(opt);
    });
    ex.onchange = () => renderExerciseCharts(ex.value);
  }
  $$("#progress-seg button").forEach(b => {
    b.classList.toggle("active", b.dataset.seg === progressSeg);
    b.onclick = () => { progressSeg = b.dataset.seg; renderProgress(); };
  });
  $$(".seg-panel").forEach(p => p.classList.toggle("hidden", p.id !== `seg-${progressSeg}`));

  if (progressSeg === "overview") { renderThisWeekTiles(); renderSessionCompare(); renderSplitCharts(); renderConsistency(); }
  if (progressSeg === "exercises") { renderProgression(); renderExerciseCharts(ex.value || ex.options[0]?.value); }
  if (progressSeg === "records")   { renderPRTimeline(); renderPRList(); }
  if (progressSeg === "insights")  { renderInsights(); }
}

// Shared per-workout aggregate (used by History, week tiles, analytics)
function workoutStats(w) {
  let volume = 0, sets = 0, best1rm = 0, cardioMin = 0, cardioMi = 0, timedSec = 0, bwReps = 0;
  w.entries.forEach(e => {
    const ex = state.exercises.find(x => x.id === e.exerciseId);
    const type = exerciseType(ex);
    e.sets.forEach(s => {
      if (!setHasData(s)) return;
      switch (type) {
        case "cardio": cardioMin += parseNum(s.duration); cardioMi += parseNum(s.distance); break;
        case "timed": timedSec += parseNum(s.seconds); sets++; break;
        case "bodyweight": bwReps += parseNum(s.reps); sets++; break;
        default: {
          const v = setVolume(s.load, s.reps);
          if (v > 0) { volume += v; sets++; }
          const r = oneRM(parseNum(s.load), parseNum(s.reps));
          if (r > best1rm) best1rm = r;
        }
      }
    });
  });
  [cardioMin, cardioMi, timedSec, bwReps] = [cardioMin, cardioMi, timedSec, bwReps].map(round2);
  return { volume, sets, best1rm, cardioMin, cardioMi, timedSec, bwReps, durationMin: cardioMin };
}

const pct = (x) => x == null ? "—" : `${Math.round(x * 100)}%`;
const statusIcon = (s) => s === "up" ? `<span class="st up">▲</span>` : s === "down" ? `<span class="st down">▼</span>` : s === "first" ? `<span class="st first">new</span>` : `<span class="st flat">=</span>`;

function renderThisWeekTiles() {
  const wrap = $("#this-week-tiles"); if (!wrap) return;
  const now = Analytics.weekSummary(0), past = Analytics.weekSummary(-1);
  const tile = (label, value, unit, cur, prev, precision = 0, opts = {}) => {
    let delta = "";
    if (prev != null && prev > 0 && cur != null) {
      const diff = opts.pct ? cur - prev : round2(cur - prev);
      const cls = diff > 0 ? "up" : diff < 0 ? "down" : "";
      delta = `<div class="tile-delta ${cls}">${diff > 0 ? "+" : ""}${opts.pct ? Math.round(diff * 100) + " pts" : fmt(diff, precision)} vs last wk</div>`;
    } else if (opts.sub) delta = `<div class="tile-delta muted">${opts.sub}</div>`;
    return `<div class="week-tile ${opts.cls || ""}"><div class="tile-label">${label}</div><div class="tile-value">${value}<span class="tile-unit">${unit}</span></div>${delta}</div>`;
  };
  wrap.innerHTML =
    tile("Overload", now.score == null ? "—" : Math.round(now.score * 100), now.score == null ? "" : "%", now.score, past.score, 0, { pct: true, sub: `${now.improved}/${now.compared} lifts improved`, cls: "hero" }) +
    tile("PRs", now.prs, "", now.prs, past.prs, 0, { sub: "new records", cls: now.prs ? "hero-pr" : "" }) +
    tile("Workouts", now.workouts, "", now.workouts, past.workouts) +
    tile("Sets", now.sets, "", now.sets, past.sets) +
    tile("Time", (now.minutes/60).toFixed(1), " hr", now.minutes/60, past.minutes/60, 1) +
    tile("Cardio", fmt(now.cardioMin, 2), " min", now.cardioMin, past.cardioMin, 2);
  const r = now.range, a = new Date(r.start + "T00:00:00"), b = new Date(r.end + "T00:00:00"); b.setDate(b.getDate() - 1);
  const f = d => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  $("#this-week-range").textContent = `${f(a)} – ${f(b)}`;
}

function renderSessionCompare() {
  const el = $("#session-compare"); if (!el) return;
  const { sessions } = Analytics.replay();
  const recent = sessions.slice(-6).reverse();
  if (!recent.length) { el.innerHTML = `<div class="muted small">No completed sessions yet.</div>`; return; }
  el.innerHTML = recent.map(s => {
    const w = s.workout;
    const head = s.compared
      ? `<strong>${s.improved}/${s.compared}</strong> improved${s.regressed ? ` · <span class="down">${s.regressed} down</span>` : ""}${s.prs ? ` · <span class="pr">${s.prs} PR${s.prs > 1 ? "s" : ""}</span>` : ""}`
      : `<span class="muted">first time for these exercises</span>`;
    const rows = s.items.map(it => {
      // Lead with the most meaningful PR (e1RM > load > reps > volume), fold the rest into "+N"
      const order = { e1rm: 0, load: 1, reps: 2, seconds: 2, distance: 2, pace: 2, volume: 3 };
      const prs = it.prs.slice().sort((x, y) => (order[x.kind] ?? 9) - (order[y.kind] ?? 9));
      const note = prs.length ? prLabel(prs[0]) + (prs.length > 1 ? ` +${prs.length - 1}` : "") : (it.notes[0] || (it.status === "first" ? "baseline" : it.status === "flat" ? "same as last time" : ""));
      return `<div class="cmp-row"><span class="cmp-name">${statusIcon(it.status)}<span>${escapeHtml(it.name)}</span></span><span class="cmp-note ${prs.length ? "pr" : ""}">${escapeHtml(note)}</span></div>`;
    }).join("");
    return `<details class="session-cmp" style="--hue:${hueFor(w.day)}">
      <summary><div><div class="cmp-title">${escapeHtml(w.day || "Workout")} <span class="muted">· ${prettyDate(w.date)}</span></div><div class="cmp-head">${head}</div></div>
        <div class="cmp-bar"><div style="width:${s.score == null ? 0 : Math.round(s.score * 100)}%"></div></div></summary>
      <div class="cmp-rows">${rows}</div></details>`;
  }).join("");
}

function prLabel(p) {
  const u = state.settings.units;
  switch (p.kind) {
    case "e1rm": return `${p.bw ? "e1RM PR (BW+added) " : "e1RM PR "}${Math.round(p.value)} ${u}`;
    case "load": return `heaviest ${p.value} ${u}`;
    case "reps":
      if (p.total) return `${p.value} total reps PR`;
      if (p.bw) return p.load ? `rep PR ${p.value} × +${p.load} ${u}` : `rep PR ${p.value} (bodyweight)`;
      return `rep PR ${p.value}×${p.load} ${u}`;
    case "volume": return `volume PR ${fmt(p.value)}`;
    case "seconds": return `${p.value}s PR`;
    case "hold": return `${p.value}s hold at +${p.load} ${u}`;
    case "holdLoad": return `heaviest hold +${p.value} ${u}`;
    case "distance": return `${milesText(p.value)} mi PR`;
    case "pace": { const m = Math.floor(p.value), s = Math.round((p.value - m) * 60); return `pace PR ${m}:${String(s).padStart(2,"0")}/mi`; }
    default: return `${p.kind} PR`;
  }
}

function renderSplitCharts() {
  const host = $("#split-charts"); if (!host) return;
  splitCharts.forEach(c => c.destroy()); splitCharts = [];
  const { labels, series } = Analytics.volumeBySplit(8);
  const names = Object.keys(series).filter(k => series[k].some(v => v > 0));
  if (!names.length) { host.innerHTML = `<div class="muted small">Log a few weeks and each split gets its own chart here.</div>`; return; }
  host.innerHTML = names.map(n => `<div class="split-chart"><div class="split-name"><i style="background:hsl(${hueFor(n)} 85% 62%)"></i>${escapeHtml(n)}</div><div class="split-canvas"><canvas data-split="${escapeHtml(n)}"></canvas></div></div>`).join("");
  const c = chartBase();
  host.querySelectorAll("canvas").forEach(cv => {
    const n = cv.dataset.split; const color = `hsl(${hueFor(n)} 85% 62% / 0.85)`;
    splitCharts.push(new Chart(cv, {
      type: "bar",
      data: { labels, datasets: [{ data: series[n].map(Math.round), backgroundColor: color, borderRadius: 4, borderSkipped: false, maxBarThickness: 22 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { displayColors: false, backgroundColor: c.elev, titleColor: c.text, bodyColor: c.text } },
        scales: { x: { ticks: { color: c.dim, font: { size: 10 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 4 }, grid: { display: false }, border: { display: false } },
                  y: { display: false, beginAtZero: true } } },
    }));
  });
}

function renderConsistency() {
  const el = $("#consistency"); if (!el) return;
  const c = Analytics.consistency();
  const splits = Object.entries(c.bySplit).sort((a, b) => b[1] - a[1]);
  el.innerHTML = `
    <div class="consistency-row">
      <div class="metric"><div class="metric-label">Last 4 weeks</div><div class="metric-value">${c.total}</div><div class="metric-delta">${c.perWeek.toFixed(1)} / week</div></div>
      <div class="metric"><div class="metric-label">Week streak</div><div class="metric-value">${c.streak}</div><div class="metric-delta">${c.streak ? "weeks in a row" : "log this week to start"}</div></div>
    </div>
    <div class="split-pills">${splits.map(([n, k]) => `<span class="split-pill" style="--hue:${hueFor(n)}"><i></i>${escapeHtml(n)} <strong>${k}</strong></span>`).join("") || `<span class="muted small">No sessions in the last 4 weeks.</span>`}</div>`;
}

function renderProgression() {
  const el = $("#progression-list"); if (!el) return;
  const rows = Analytics.progression();
  if (!rows.length) { el.innerHTML = `<div class="muted small">Needs at least two sessions of an exercise.</div>`; return; }
  const u = state.settings.units;
  const fmtMetric = (r, v) => (r.metric === "e1rm" || r.metric === "effE1rm") ? `${Math.round(v)} ${u}` : r.metric === "reps" ? `${v} reps` : r.metric === "seconds" ? `${v}s` : `${milesText(v)} mi`;
  el.innerHTML = rows.map(r => `
    <div class="prog-row" data-ex="${r.exerciseId}">
      <div class="prog-main"><span class="st ${r.trend}">${r.trend === "up" ? "▲" : r.trend === "down" ? "▼" : "="}</span><span class="prog-name">${escapeHtml(r.name)}</span></div>
      <div class="prog-vals"><span class="prog-now">${fmtMetric(r, r.now)}</span><span class="prog-delta ${r.pct > 0.005 ? "up" : r.pct < -0.005 ? "down" : ""}">${r.pct > 0.005 ? "+" : ""}${Math.abs(r.pct) > 0.99 ? (r.pct > 0 ? "99%+" : "−99%") : Math.round(r.pct * 100) + "%"}</span></div>
      <div class="prog-sub muted small">${r.recentSessions} session${r.recentSessions === 1 ? "" : "s"} in 4 wks · ${r.ups} up · ${r.downs} down</div>
    </div>`).join("");
  el.querySelectorAll(".prog-row").forEach(row => row.onclick = () => { $("#progress-exercise").value = row.dataset.ex; renderExerciseCharts(row.dataset.ex); $("#progress-exercise").scrollIntoView({ behavior: "smooth", block: "start" }); });
}

function getWeekData() {
  // Per-exercise weekly aggregates (strength only) for the detail charts
  const map = {};
  state.workouts.filter(w => w.id !== activeWorkoutId).forEach(w => {
    const iw = isoWeek(w.date);
    if (!map[iw.key]) map[iw.key] = { weekKey: iw.key, label: iw.label, perExercise: {} };
    w.entries.forEach(e => {
      const isBW = exerciseType(state.exercises.find(x => x.id === e.exerciseId)) === "bodyweight";
      e.sets.forEach(s => {
        const load = isBW ? effectiveLoad(s, w.date) : parseNum(s.load);
        const v = load * parseNum(s.reps);
        const r = oneRM(load, parseNum(s.reps));
        if (v <= 0 && r <= 0) return;
        const slot = map[iw.key].perExercise[e.exerciseId] ||= { volume: 0, sets: 0, best1rm: 0 };
        slot.volume += v; if (setHasData(s)) slot.sets += 1; if (r > slot.best1rm) slot.best1rm = r;
      });
    });
  });
  return Object.values(map).sort((a,b) => a.weekKey.localeCompare(b.weekKey));
}

const chartBase = () => {
  const css = getComputedStyle(document.documentElement);
  return {
    text: css.getPropertyValue("--text").trim() || "#e7ebf0",
    dim: css.getPropertyValue("--text-dim").trim() || "#8b95a4",
    accent: css.getPropertyValue("--accent").trim() || "#6ea8ff",
    grid: css.getPropertyValue("--border").trim() || "#262d36",
    bg: css.getPropertyValue("--bg-elev").trim() || "#12161c",
    elev: css.getPropertyValue("--bg-elev-3").trim() || "#222a34",
  };
};

function makeLineChart(canvas, labels, datasets) {
  const c = chartBase();
  return new Chart(canvas, {
    type: "line",
    data: { labels, datasets: datasets.map(d => ({
      tension: 0.3,
      borderColor: d.color || c.accent,
      backgroundColor: (d.color || c.accent) + "22",
      pointBackgroundColor: c.bg,
      pointBorderColor: d.color || c.accent,
      pointBorderWidth: 2,
      pointRadius: 3.5,
      pointHoverRadius: 6,
      pointHitRadius: 14,
      borderWidth: 2,
      fill: true,
      ...d,
    })) },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: datasets.length > 1, labels: { color: c.text } },
        tooltip: {
          backgroundColor: c.elev, titleColor: c.text, bodyColor: c.text, borderColor: c.grid, borderWidth: 1,
          padding: 10, cornerRadius: 10, displayColors: false,
        },
      },
      scales: {
        x: { ticks: { color: c.dim, maxRotation: 0, autoSkip: true, maxTicksLimit: 7, font: { size: 11 } }, grid: { display: false }, border: { display: false } },
        y: { ticks: { color: c.dim, font: { size: 11 }, maxTicksLimit: 5 }, grid: { color: c.grid }, border: { display: false }, beginAtZero: true },
      },
    },
  });
}


function renderExerciseCharts(exId) {
  if (chartExerciseVolume) chartExerciseVolume.destroy();
  if (chartExercise1rm) chartExercise1rm.destroy();
  const metrics = $("#progress-metrics"); metrics.innerHTML = "";
  const table = $("#exercise-sessions"); if (table) table.innerHTML = "";
  if (!exId) return;
  const ex = state.exercises.find(e => e.id === exId);
  const type = exerciseType(ex);
  const hist = Analytics.exerciseHistory(exId, 8);
  const u = state.settings.units;

  if (!hist.length) { metrics.innerHTML = `<div class="muted small">No sessions logged for this exercise yet.</div>`; return; }
  const cur = hist[0], prev = hist[1];
  const card = (label, value, delta, unit = "", digits = 2) => {
    const cls = delta > 0 ? "up" : delta < 0 ? "down" : "";
    const d = delta != null && Number.isFinite(delta) && Math.abs(delta) > 0.001 ? `<div class="metric-delta ${cls}">${delta > 0 ? "+" : ""}${fmt(delta, digits)}${unit} vs last</div>` : `<div class="metric-delta">${prev ? "same as last" : "first session"}</div>`;
    return `<div class="metric"><div class="metric-label">${label}</div><div class="metric-value">${value}</div>${d}</div>`;
  };
  if (type === "strength") {
    metrics.innerHTML = [
      card(`Best e1RM (${u})`, fmt(cur.e1rm, 1), prev ? cur.e1rm - prev.e1rm : null, "", 1),
      card("Top set", `${cur.topLoad}×${cur.repsAtTop}`, prev && cur.topLoad === prev.topLoad ? cur.repsAtTop - prev.repsAtTop : (prev ? cur.topLoad - prev.topLoad : null), prev && cur.topLoad === prev.topLoad ? " reps" : ` ${u}`),
      card("Volume", fmt(cur.volume), prev ? cur.volume - prev.volume : null, "", 1),
    ].join("");
  } else if (type === "cardio") {
    metrics.innerHTML = [card("Distance", `${milesText(cur.distance)} mi`, prev ? cur.distance - prev.distance : null, " mi"), card("Minutes", fmt(cur.duration, 2), prev ? cur.duration - prev.duration : null, " min"), card("Avg HR", cur.avgHR ? fmt(cur.avgHR, 1) : "—", null)].join("");
  } else if (type === "bodyweight") {
    metrics.innerHTML = [
      card(`Effective e1RM (${u})`, cur.effE1rm ? fmt(cur.effE1rm) : "—", prev && prev.effE1rm ? cur.effE1rm - prev.effE1rm : null, "", 1),
      card("Top set", `${cur.repsAtTop}${cur.topLoad ? ` +${cur.topLoad}` : ""} @ BW ${fmt(cur.bw || 0)}`, prev && prev.bw ? (cur.bw || 0) - prev.bw : null, ` ${u} BW`),
      card("Rel. strength", cur.relStrength ? `${cur.relStrength.toFixed(2)}× BW` : "—", prev && prev.relStrength ? cur.relStrength - prev.relStrength : null, "×"),
    ].join("");
  } else {
    const sameLoad = prev && cur.topLoad === (prev.topLoad || 0);
    metrics.innerHTML = [
      card("Best hold", `${cur.bestSet}s`, prev ? cur.bestSet - prev.bestSet : null, "s"),
      card("Top set", `${cur.secsAtTop}s${cur.topLoad ? ` +${cur.topLoad}` : ""}`, prev ? (sameLoad ? cur.secsAtTop - (prev.secsAtTop || 0) : cur.topLoad - (prev.topLoad || 0)) : null, sameLoad ? "s" : ` ${u}`),
      card("Total seconds", cur.seconds, prev ? cur.seconds - prev.seconds : null),
    ].join("");
  }

  // Charts (strength + bodyweight — weekly best e1RM and volume; bodyweight uses BW + added)
  if (type === "strength" || type === "bodyweight") {
    const data = getWeekData();
    const points = data.map(d => ({ label: d.label, volume: d.perExercise[exId]?.volume || 0, best1rm: d.perExercise[exId]?.best1rm || 0 })).filter(p => p.volume > 0 || p.best1rm > 0);
    if (points.length) {
      chartExercise1rm = makeLineChart($("#chart-exercise-1rm"), points.map(p => p.label), [{ label: "Estimated 1RM", data: points.map(p => +p.best1rm.toFixed(1)) }]);
      chartExerciseVolume = makeLineChart($("#chart-exercise-volume"), points.map(p => p.label), [{ label: "Weekly volume", data: points.map(p => Math.round(p.volume)), color: chartBase().dim }]);
    }
  }

  // Session table
  if (table) {
    const line = (h) => type === "strength" ? `${h.topLoad}×${h.repsAtTop} · e1RM ${Math.round(h.e1rm)} · vol ${fmt(h.volume)}`
      : type === "cardio" ? `${fmt(h.duration, 2)} min · ${milesText(h.distance)} mi${h.avgHR ? ` · ${fmt(h.avgHR, 1)} bpm` : ""}`
      : type === "timed" ? `${h.seconds}s total · best ${h.bestSet}s${h.topLoad ? ` · ${h.secsAtTop}s +${h.topLoad}` : ""}`
      : `${h.reps} reps${h.topLoad ? ` · +${h.topLoad}` : ""} @ BW ${fmt(h.bw || 0)}${h.effE1rm ? ` · e1RM ${fmt(h.effE1rm)}` : ""}`;
    table.innerHTML = `<div class="health-group-title" style="margin-top:14px">Last ${hist.length} sessions</div>` + hist.map(h => `
      <div class="sess-row"><div><div class="sess-date">${prettyDate(h.date)} <span class="muted">· ${escapeHtml(h.day || "")}</span></div><div class="sess-line">${line(h)}</div></div>
      <div class="sess-status">${statusIcon(h.status)}${h.prs.length ? `<span class="pr-badge">PR</span>` : ""}</div></div>`).join("");
  }
}

function renderPRTimeline() {
  const el = $("#pr-timeline"); if (!el) return;
  const prs = Analytics.recentPRs(20);
  if (!prs.length) { el.innerHTML = `<div class="muted small">PRs appear here once an exercise beats its earlier sessions.</div>`; return; }
  let lastDate = "";
  el.innerHTML = prs.map(p => {
    const dateHead = p.date !== lastDate ? `<div class="pr-date">${prettyDate(p.date)}</div>` : "";
    lastDate = p.date;
    return `${dateHead}<div class="pr-event"><span class="pr-kind ${p.kind}">${p.kind === "e1rm" ? "1RM" : p.kind}</span><span class="pr-ex">${escapeHtml(p.name)}</span><span class="pr-val">${escapeHtml(prLabel(p).replace(/^(e1RM PR|heaviest|rep PR|volume PR|pace PR)\s*/, ""))}${p.prevValue ? `<em>was ${p.kind === "volume" ? fmt(p.prevValue) : p.kind === "pace" ? "" : p.kind === "e1rm" ? Math.round(p.prevValue) : round2(p.prevValue)}</em>` : ""}</span></div>`;
  }).join("");
}

function renderPRList() {
  const list = $("#pr-list"); if (!list) return;
  const rows = Analytics.recordsTable().filter(r => r.prs.e1rm || r.prs.load || r.prs.reps);
  if (!rows.length) { list.innerHTML = `<div class="muted small">Log a few strength sets to see records.</div>`; return; }
  const u = state.settings.units;
  list.innerHTML = rows.map(r => `
    <div class="pr-row">
      <div class="pr-name">${escapeHtml(r.name)}</div>
      <div class="pr-detail">${[
        r.prs.load ? `heaviest ${r.prs.load.value} ${u}` : null,
        r.prs.reps ? `rep PR ${r.prs.reps.value}×${r.prs.reps.load}` : null,
        r.last ? `last PR ${prettyDate(r.last)}` : null,
      ].filter(Boolean).join(" · ")}</div>
      <div class="pr-value">${r.prs.e1rm ? r.prs.e1rm.value.toFixed(1) : "—"} <span class="muted small">${u} e1RM</span></div>
    </div>`).join("");
}

function renderInsights() {
  const list = $("#insights-list"), intro = $("#insights-intro"), best = $("#best-sessions");
  if (!list) return;
  const ins = Analytics.insights();
  intro.textContent = ins.sessions < 6
    ? `${ins.sessions} of 6 sessions`
    : `${ins.sessions} sessions · ${ins.withHealth} with Watch data · ${ins.withNutrition} with nutrition`;
  const ready = ins.results.filter(r => r.ready);
  const waiting = ins.results.filter(r => !r.ready);
  const bar = (v) => `<div class="ins-bar"><div style="width:${v == null ? 0 : Math.round(v * 100)}%"></div></div>`;
  list.innerHTML = ready.map(r => {
    const better = r.delta > 0.05 ? "a" : r.delta < -0.05 ? "b" : "none";
    const headline = better === "a" ? `Better sessions with ${r.a}` : better === "b" ? `Better sessions with ${r.b}` : `${r.label}: no clear difference yet`;
    return `<div class="insight ${better === "none" ? "neutral" : ""}">
      <div class="ins-title">${escapeHtml(headline)}</div>
      <div class="ins-grid">
        <div><div class="ins-label">${escapeHtml(r.a)} <span class="muted">n=${r.nA}</span></div>${bar(r.scoreA)}<div class="ins-num">${pct(r.scoreA)} improved · ${r.prA == null ? "—" : r.prA.toFixed(1)} PRs/session</div></div>
        <div><div class="ins-label">${escapeHtml(r.b)} <span class="muted">n=${r.nB}</span></div>${bar(r.scoreB)}<div class="ins-num">${pct(r.scoreB)} improved · ${r.prB == null ? "—" : r.prB.toFixed(1)} PRs/session</div></div>
      </div></div>`;
  }).join("") + (waiting.length ? `<div class="ins-waiting"><div class="health-group-title">Still collecting</div>${waiting.map(r => `<span class="split-pill"><i style="background:var(--text-faint)"></i>${escapeHtml(r.label)} <strong>${Math.min(r.nA, r.nB)}/3</strong></span>`).join("")}</div>` : "");
  if (!ready.length && !waiting.length) list.innerHTML = `<div class="muted small">Finish a few more workouts to start seeing patterns.</div>`;

  if (best) {
    best.innerHTML = ins.best.length ? ins.best.map(c => {
      const bits = [];
      if (c.sleep != null) bits.push(`${c.sleep.toFixed(1)}h sleep`);
      if (c.proteinHit != null) bits.push(c.proteinHit ? "protein ✓" : "protein ✗");
      if (c.hrv != null) bits.push(`HRV ${Math.round(c.hrv)}`);
      if (c.rhr != null) bits.push(`RHR ${Math.round(c.rhr)}`);
      if (c.restDays != null) bits.push(`${c.restDays} rest day${c.restDays === 1 ? "" : "s"}`);
      if (c.mins) bits.push(`${c.mins} min`);
      return `<div class="best-row" style="--hue:${hueFor(c.session.workout.day)}"><div><div class="sess-date">${escapeHtml(c.session.workout.day || "Workout")} <span class="muted">· ${prettyDate(c.date)}</span></div><div class="sess-line">${bits.length ? bits.join(" · ") : "no Health data for this day"}</div></div><div class="best-score"><strong>${pct(c.score)}</strong>${c.prs ? `<span class="pr-badge">${c.prs} PR</span>` : ""}</div></div>`;
    }).join("") : `<div class="muted small">Needs sessions with at least two comparable lifts.</div>`;
  }
}

/* ───────── Library view ───────── */
function renderLibrary() {
  const list = $("#library-list");
  const q = ($("#library-search").value || "").trim().toLowerCase();
  const items = state.exercises
    .filter(e => !q || e.name.toLowerCase().includes(q))
    .sort((a,b) => a.name.localeCompare(b.name));
  if (items.length === 0) {
    list.innerHTML = `<div class="card muted" style="text-align:center;padding:30px">No exercises match.</div>`;
    return;
  }
  list.innerHTML = items.map(e => `
    <div class="library-item" data-id="${e.id}">
      <div>
        <div class="library-name">${escapeHtml(e.name)}</div>
        <div class="library-meta">${exerciseType(e) !== "strength" ? `<span class="type-tag ${exerciseType(e)}">${EXERCISE_TYPES[exerciseType(e)].label}</span> ` : ""}${e.defaultSets}×${escapeHtml(e.defaultRepRange || "?")} ${e.days.map(d => `<span class="tag">${d}</span>`).join("")}</div>
      </div>
      <span class="muted">›</span>
    </div>`).join("");
  list.querySelectorAll(".library-item").forEach(el => {
    el.onclick = () => openExerciseEditor(el.dataset.id);
  });
}

function openExerciseEditor(id, afterSave) {
  const modal = $("#exercise-edit-modal");
  const title = $("#exercise-edit-title");
  const nameInp = $("#exercise-edit-name");
  const typeInp = $("#exercise-edit-type");
  const setsInp = $("#exercise-edit-sets");
  const repInp = $("#exercise-edit-reprange");
  const daysInp = $("#exercise-edit-days");
  const delBtn = $("#btn-exercise-edit-delete");

  const isNew = !id;
  const ex = isNew ? { id: uid(), name: "", type: "strength", defaultSets: 3, defaultRepRange: "", days: [] } : state.exercises.find(e => e.id === id);
  if (!ex) return;
  title.textContent = isNew ? "New exercise" : "Edit exercise";
  nameInp.value = ex.name;
  typeInp.value = ex.type || "strength";
  setsInp.value = ex.defaultSets;
  repInp.value = ex.defaultRepRange;
  daysInp.value = ex.days.join(", ");
  delBtn.style.display = isNew ? "none" : "inline-flex";

  $("#btn-exercise-edit-save").onclick = () => {
    const name = nameInp.value.trim();
    if (!name) { toast("Name is required"); return; }
    ex.name = name;
    const newType = EXERCISE_TYPES[typeInp.value] ? typeInp.value : "strength";
    const oldType = exerciseType(ex);
    if (!isNew && oldType === "strength" && (newType === "bodyweight" || newType === "timed")) {
      // Logged weights were probably body weight on a machine, not added load — offer to clear them.
      const affected = state.workouts.filter(w => w.entries.some(e => e.exerciseId === ex.id && e.sets.some(s => parseNum(s.load) > 0)));
      if (affected.length && !confirm(`${affected.length} past session${affected.length > 1 ? "s" : ""} logged a weight for ${ex.name}.\n\n${newType === "timed" ? "OK = keep those numbers as added weight.\nCancel = clear them." : "OK = keep those numbers as ADDED weight (belt/vest).\nCancel = clear them (they were body weight / machine weight)."}`)) {
        affected.forEach(w => { w.entries.forEach(e => { if (e.exerciseId === ex.id) e.sets.forEach(s => { s.load = ""; }); }); w.updatedAt = Date.now(); });
      }
    }
    ex.type = newType;
    ex.defaultSets = parseInt(setsInp.value) || 3;
    ex.defaultRepRange = repInp.value.trim();
    ex.days = daysInp.value.split(",").map(d => d.trim()).filter(Boolean);
    ex.updatedAt = Date.now();
    if (isNew) state.exercises.push(ex);
    // Update day lists too
    Object.keys(state.days).forEach(d => {
      state.days[d] = state.days[d].filter(n => n.toLowerCase() !== ex.name.toLowerCase());
    });
    ex.days.forEach(d => {
      state.days[d] = state.days[d] || [];
      if (!state.days[d].includes(ex.name)) state.days[d].push(ex.name);
    });
    saveState();
    modal.classList.add("hidden");
    if (typeof afterSave === "function") afterSave(ex); else renderLibrary();
    toast(isNew ? "Added" : "Saved");
  };
  delBtn.onclick = () => {
    if (!confirm(`Delete ${ex.name}? Past workouts that reference it will keep their data, but the exercise won't appear in the library.`)) return;
    state.exercises = state.exercises.filter(e => e.id !== ex.id);
    Object.keys(state.days).forEach(d => {
      state.days[d] = state.days[d].filter(n => n.toLowerCase() !== ex.name.toLowerCase());
    });
    saveState();
    modal.classList.add("hidden");
    renderLibrary();
    toast("Deleted");
  };

  modal.classList.remove("hidden");
  setTimeout(() => nameInp.focus(), 100);
}

/* ───────── Templates view ───────── */
function renderTemplates() {
  const list = $("#templates-list");
  if (state.templates.length === 0) {
    list.innerHTML = `<div class="card muted" style="text-align:center;padding:30px">No templates yet. Tap + New to create one.</div>`;
    return;
  }
  list.innerHTML = state.templates.map(t => `
    <div class="card template-edit-card" data-id="${escapeHtml(t.id)}">
      <input class="template-name-input" type="text" value="${escapeHtml(t.name)}" placeholder="Template name" autocapitalize="words">
      <input class="template-subtitle-input" type="text" value="${escapeHtml(t.subtitle || "")}" placeholder="Subtitle (e.g. Chest · Shoulders)">
      <div class="template-exercise-list">
        ${t.exercises.length === 0
          ? `<div class="muted small" style="padding:8px 4px">No exercises yet.</div>`
          : t.exercises.map((ex, i) => `
            <div class="template-exercise-row" data-index="${i}">
              <button class="btn-reorder up" data-dir="up" data-index="${i}" aria-label="Move up">▲</button>
              <button class="btn-reorder down" data-dir="down" data-index="${i}" aria-label="Move down">▼</button>
              <span class="ex-text">${escapeHtml(ex)}</span>
              <button class="icon-btn danger btn-remove-tpl-ex" data-index="${i}" aria-label="Remove">×</button>
            </div>
          `).join("")}
      </div>
      <div class="row actions">
        <button class="btn btn-secondary btn-add-tpl-ex">+ Add exercise</button>
        <button class="btn btn-ghost danger btn-delete-tpl">Delete</button>
      </div>
    </div>
  `).join("");

  list.querySelectorAll(".template-edit-card").forEach(card => {
    const id = card.dataset.id;
    const t = state.templates.find(x => x.id === id);
    if (!t) return;

    const touch = () => { t.updatedAt = Date.now(); saveState(); };
    card.querySelector(".template-name-input").addEventListener("input", e => { t.name = e.target.value; touch(); });
    card.querySelector(".template-subtitle-input").addEventListener("input", e => { t.subtitle = e.target.value; touch(); });
    card.querySelectorAll(".btn-remove-tpl-ex").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const i = +btn.dataset.index;
        t.exercises.splice(i, 1);
        touch();
        renderTemplates();
      };
    });
    card.querySelectorAll(".btn-reorder").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const i = +btn.dataset.index;
        const dir = btn.dataset.dir;
        const j = dir === "up" ? i - 1 : i + 1;
        if (j < 0 || j >= t.exercises.length) return;
        [t.exercises[i], t.exercises[j]] = [t.exercises[j], t.exercises[i]];
        touch();
        renderTemplates();
      };
    });
    card.querySelector(".btn-add-tpl-ex").onclick = () => {
      openPicker(exId => {
        const ex = state.exercises.find(e => e.id === exId);
        if (!ex) return;
        if (t.exercises.includes(ex.name)) {
          toast("Already in template");
          return;
        }
        t.exercises.push(ex.name);
        touch();
        renderTemplates();
      });
    };
    card.querySelector(".btn-delete-tpl").onclick = () => {
      if (!confirm(`Delete the "${t.name}" template?`)) return;
      state.templates = state.templates.filter(x => x.id !== id);
      saveState();
      renderTemplates();
      toast("Template deleted");
    };
  });
}

/* ───────── Health view ───────── */
let healthCurrentDate = null;

function renderHealth() {
  const date = healthCurrentDate || todayISO();
  healthCurrentDate = date;

  $("#health-date").value = date;
  $("#balance-date-label").textContent = prettyDate(date);

  // Macros
  const n = getNutritionFor(date);
  $("#m-protein").value = n.protein;
  $("#m-carbs").value = n.carbs;
  $("#m-fat").value = n.fat;
  $("#m-notes").value = n.notes;
  updateMacroDisplay(n);

  // Profile
  const p = state.profile;
  $("#p-height").value = p.height;
  $("#p-weight").value = p.weight;
  $("#p-age").value = p.age;
  $("#p-sex").value = p.sex;
  $("#p-activity").value = p.activity;
  const pgIn = $("#p-goal-protein"), cgIn = $("#p-goal-cal");
  if (pgIn) pgIn.value = p.goals?.protein || "";
  if (cgIn) cgIn.value = p.goals?.calories || "";
  updateProfileDisplay(p);
  const bwDate = $("#bw-date"); if (bwDate && !bwDate.value) bwDate.value = todayISO();
  renderBodyweightCard();
  renderNutritionSyncStatus();

  // Health snapshot
  renderHealthSnapshot();

  // Energy balance
  updateBalance(date, n);
}

function updateMacroDisplay(n) {
  const e = effectiveNutrition(n);
  const h = n.health || {};
  // Placeholders carry the Health-synced value so the field reads as filled but editable
  $("#m-protein").placeholder = h.protein != null ? String(Math.round(h.protein)) : "g";
  $("#m-carbs").placeholder   = h.carbs   != null ? String(Math.round(h.carbs))   : "g";
  $("#m-fat").placeholder     = h.fat     != null ? String(Math.round(h.fat))     : "g";
  $("#m-protein-kcal").textContent = `${fmt((e.protein || 0) * 4)} kcal`;
  $("#m-carbs-kcal").textContent   = `${fmt((e.carbs || 0) * 4)} kcal`;
  $("#m-fat-kcal").textContent     = `${fmt((e.fat || 0) * 9)} kcal`;
  $("#macro-total").textContent = `${fmt(e.kcal)} kcal`;
  const src = $("#macro-source");
  if (src) src.textContent = e.fromHealth ? "from Apple Health" : (Object.keys(h).length ? "typed · Health values greyed" : "");

  // Goals
  const p = state.profile;
  const pg = proteinGoalFor(p), cg = calorieGoalFor(p);
  const bar = (id, val, goal, d = 0) => {
    const el = $(id); if (!el) return;
    const pct = goal ? Math.min(100, Math.round((val || 0) / goal * 100)) : 0;
    el.querySelector(".goal-fill").style.width = pct + "%";
    el.classList.toggle("met", !!goal && (val || 0) >= goal);
    el.classList.toggle("over", id === "#goal-cal" && !!goal && (val || 0) > goal * 1.1);
    el.querySelector(".goal-val").textContent = goal ? `${fmt(val || 0, d)} / ${fmt(goal, d)}` : fmt(val || 0, d);
  };
  bar("#goal-protein", e.protein, pg, 1);
  bar("#goal-cal", e.kcal, cg);
  const pgIn = $("#p-goal-protein"), cgIn = $("#p-goal-cal");
  if (pgIn) pgIn.placeholder = pg ? `${pg} (suggested)` : "g";
  if (cgIn) cgIn.placeholder = cg ? `${cg} (TDEE)` : "kcal";
}

function stepView() {
  const s = nativeSteps;
  if (s && stepBridge()) {
    return {
      today: s.date, goal: s.goal, todaySteps: s.todaySteps, goalMet: s.goalMet, todayCounts: s.todayCounts,
      streak: s.streak, workouts: s.workoutsThisWeek, workoutGoal: s.workoutGoal,
      weekTotal: s.weekTotal, weekTarget: s.weekTarget,
      last14: (s.last14 || []).map(d => ({ date: d.date, steps: d.steps, hit: d.hit, rescued: d.rescued, hasData: d.hasData })),
      longGoal: sameLongGoal(s.longGoal) ? s.longGoal : longGoalFromState(s.date),
    };
  }
  const w = streakInfo();
  return {
    today: todayISO(), goal: w.goal, todaySteps: w.todaySteps ?? 0, goalMet: w.todayGoalMet, todayCounts: w.todayHit,
    streak: w.streak, workouts: w.workouts, workoutGoal: w.workoutGoal,
    weekTotal: Math.round(w.week.total), weekTarget: w.week.needWithToday,
    last14: w.last14.map(d => ({ date: d.date, steps: d.steps, hit: d.hit, rescued: d.rescued, hasData: d.known })),
    longGoal: longGoalFromState(),
  };
}

// The phone's numbers only stand while they were computed for the plan in settings.
function sameLongGoal(g) {
  const p = state.settings.stepLongGoal;
  if (!g || !p) return !g && !p;
  return g.target === p.target && g.start === p.start && g.end === p.end;
}

const longDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
  month: "short", day: "numeric", ...(iso.slice(0, 4) !== todayISO().slice(0, 4) ? { year: "numeric" } : {}),
});

function syncLongGoalFields() {
  const plan = state.settings.stepLongGoal;
  const set = (sel, val) => { const el = $(sel); if (el && document.activeElement !== el) el.value = val; };
  set("#setting-long-target", plan ? plan.target.toLocaleString() : "");
  set("#setting-long-start", plan ? plan.start : "");
  set("#setting-long-end", plan ? plan.end : "");
  const startEl = $("#setting-long-start"); if (startEl) startEl.min = addDaysISO(todayISO(), -399);
  $("#btn-long-clear")?.classList.toggle("hidden", !plan);
}

/* ───────── Cheers ─────────
   What makes the goals feel like something: a medal every 10%, a ring for each goal's day,
   and a little noise when one lands. What's shown is worked out from the goal figures; the
   only thing stored is how far each goal has already been cheered (state.cheers), so a
   medal is celebrated once, however many devices see it. */
const reducedMotion = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// A tap from the phone's haptic engine. "tick" for a rep logged, "success" and "burst" for
// rings and medals.
let nativeHaptics = true, tapSwitch;
function haptic(kind = "tick") {
  const bridge = window.Capacitor?.isNativePlatform?.() ? window.Capacitor?.Plugins?.StreakBridge : null;
  if (bridge && nativeHaptics) {
    try { bridge.haptic?.({ style: kind })?.catch?.(() => { nativeHaptics = false; }); } catch { nativeHaptics = false; }
    return;
  }
  // An older build has no haptic method; iOS Safari ticks when a switch-styled checkbox is toggled
  if (!/iPhone|iPad/.test(navigator.userAgent)) return;
  try {
    if (!tapSwitch) {
      tapSwitch = document.createElement("label");
      tapSwitch.setAttribute("aria-hidden", "true");
      tapSwitch.style.cssText = "position:fixed;left:-99px;top:-99px;width:1px;height:1px;opacity:0;pointer-events:none";
      tapSwitch.innerHTML = '<input type="checkbox" switch tabindex="-1">';
      document.body.appendChild(tapSwitch);
    }
    tapSwitch.click();
  } catch {}
}

const resolveColor = (c) => {
  const m = /^var\((--[\w-]+)\)$/.exec(c || "");
  return m ? getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() : c;
};

const confetti = (() => {
  const COLORS = ["#5b8cff", "#3ddc97", "#ffb454", "#ff7a59", "#b58cff", "#38c7d8", "#ff7eb6"];
  let cv = null, ctx = null, parts = [], raf = 0, last = 0;
  function step(dt) {
    for (const p of parts) {
      p.t += dt;
      p.vx *= Math.exp(-1.6 * dt);
      p.vy = p.vy * Math.exp(-0.9 * dt) + 1500 * dt;     // gravity wins as the burst slows
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
    parts = parts.filter(p => p.t < p.ttl && p.y < innerHeight + 30);
  }
  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      const fade = p.t > p.ttl * 0.7 ? 1 - (p.t - p.ttl * 0.7) / (p.ttl * 0.3) : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fade);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.t * p.flip));              // paper turning over
      ctx.fillStyle = p.color;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, 6.2832); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    step(dt); draw();
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = 0; cv.style.display = "none"; }
  }
  function burst({ x = innerWidth / 2, y = innerHeight * 0.4, count = 70, power = 1, aim = -Math.PI / 2, spread = 2, colors = COLORS } = {}) {
    if (reducedMotion()) return;
    if (!cv) {
      cv = document.createElement("canvas");
      cv.className = "confetti";
      cv.setAttribute("aria-hidden", "true");
      document.body.appendChild(cv);
      ctx = cv.getContext("2d");
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cv.style.display = "block";
    for (let i = 0; i < count; i++) {
      const a = aim + (Math.random() - 0.5) * spread, v = (380 + Math.random() * 620) * power;
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 14,
        t: 0, ttl: 1.8 + Math.random() * 1.1, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6,
        flip: 6 + Math.random() * 10, round: Math.random() < 0.25, color: colors[(Math.random() * colors.length) | 0],
      });
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  return { burst, step, draw, COLORS, get live() { return parts.length; } };
})();

let cheerTimer;
function showCheer({ emoji, title, sub, big }) {
  let el = $("#cheer");
  if (!el) {
    el = document.createElement("div");
    el.id = "cheer";
    el.className = "cheer";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.innerHTML = '<span class="cheer-emoji"></span><div><strong></strong><span class="cheer-sub"></span></div>';
    el.addEventListener("click", () => el.classList.remove("show"));
    document.body.appendChild(el);
  }
  el.querySelector(".cheer-emoji").textContent = emoji;
  el.querySelector("strong").textContent = title;
  el.querySelector(".cheer-sub").textContent = sub || "";
  el.classList.toggle("big", !!big);
  el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");   // restart if one follows another
  clearTimeout(cheerTimer);
  cheerTimer = setTimeout(() => el.classList.remove("show"), big ? 4200 : 3000);
}

// "+20" rising off the button that was tapped
function floatText(text, rect, color) {
  if (reducedMotion() || !rect) return;
  const el = document.createElement("span");
  el.className = "float-n";
  el.textContent = text;
  el.style.cssText = `left:${rect.left + rect.width / 2}px;top:${rect.top}px;color:${color || "var(--accent)"}`;
  document.body.appendChild(el);
  el.animate?.([
    { transform: "translate(-50%, 0) scale(0.7)", opacity: 0 },
    { transform: "translate(-50%, -24px) scale(1.15)", opacity: 1, offset: 0.25 },
    { transform: "translate(-50%, -80px) scale(1)", opacity: 0 },
  ], { duration: 950, easing: "cubic-bezier(.2,.7,.3,1)" });
  setTimeout(() => el.remove(), 1100);
}

// What each number, bar and ring showed last time, so a change plays from there and a card
// seen for the first time fills from empty.
const fxSeen = new Map();
const painted = new Map(), busy = new Map(), waiting = new Map();
const FX_HOSTS = { goals: ["#goals-list", "#goals-past", "#rewards-view", "#an-tiles", "#an-chart", "#an-activity", "#an-records", "#an-best"], steps: ["#steps-card", "#goal-card"] };
// Opening a tab starts its numbers over from empty
const forgetFx = (surface) => {
  for (const k of [...fxSeen.keys()]) if (k.startsWith(surface + "|")) fxSeen.delete(k);
  for (const sel of FX_HOSTS[surface] || []) {
    const host = $(sel);
    painted.delete(host); busy.delete(host); waiting.delete(host);
  }
};
// Redraws a host only if its markup changed. A refresh that lands while the numbers are still
// counting up (`auto`) is drawn once they've landed, rather than cutting them short.
function paint(host, html, auto = false) {
  const wait = (busy.get(host) || 0) - performance.now();
  if (auto && wait > 0) {
    if (!waiting.has(host)) setTimeout(() => { const h = waiting.get(host); waiting.delete(host); if (h != null) paint(host, h); }, wait + 30);
    waiting.set(host, html);
    return false;
  }
  waiting.delete(host);
  if (painted.get(host) === html && host.firstChild) return false;
  painted.set(host, html);
  host.innerHTML = html;
  busy.set(host, playFx(host) ? performance.now() + 1100 : 0);
  return true;
}
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function rollNumber(el, from, to) {
  const text = el.dataset.fmt === "pct" ? (v) => `${v}%` : (v) => fmt(v, 2);
  const ms = 700, t0 = performance.now();
  const step = Number.isInteger(from) && Number.isInteger(to) ? Math.round : round2;   // 0.7 → 0.8 never flashes "1"
  const tick = (now) => {
    if (!el.isConnected) return;
    const t = Math.min(1, (now - t0) / ms);
    el.textContent = text(t < 1 ? step(from + (to - from) * easeOut(t)) : to);
    if (t < 1) requestAnimationFrame(tick);
  };
  el.textContent = text(from);
  requestAnimationFrame(tick);
  setTimeout(() => { el.textContent = text(to); }, ms + 300);   // land on the right number even if frames were skipped
}

// The markup always carries the final state; this plays it forward from what was seen before.
function playFx(root) {
  if (!root) return false;
  let moved = false;
  const calm = reducedMotion();
  const seen = (el, to) => { const from = fxSeen.get(el.dataset.rk) ?? 0; fxSeen.set(el.dataset.rk, to); return calm ? to : from; };
  root.querySelectorAll("[data-roll]").forEach(el => {
    const to = Number(el.dataset.roll), from = seen(el, to);
    if (from !== to) { rollNumber(el, from, to); moved = true; }
  });
  root.querySelectorAll("[data-grow]").forEach(el => {                 // bars rise once each time a tab opens
    if (fxSeen.has(el.dataset.rk)) return;
    fxSeen.set(el.dataset.rk, 1);
    if (!calm) { el.classList.add("grow"); moved = true; }
  });
  root.querySelectorAll("[data-dial]").forEach(el => {                 // rings
    const to = Number(el.dataset.dial), from = seen(el, to);
    if (from === to) return;
    moved = true;
    const C = Number(el.getAttribute("stroke-dasharray"));
    el.style.transition = "none";
    el.style.strokeDashoffset = C * (1 - from);
    void el.getBoundingClientRect();
    el.style.transition = "";
    el.style.strokeDashoffset = C * (1 - to);
  });
  return moved;
}

// ── Medals: one every 10% ──
const MEDAL_LINES = ["", "On the board", "Rolling", "In the groove", "Closing on halfway", "Halfway there", "Past the hump", "Home stretch", "Nearly there", "So close", "Done"];
const medalEmoji = (lvl) => lvl >= 10 ? "🏆" : lvl === 5 ? "🥇" : "🏅";
const medalLevel = (g) => g && g.target > 0 ? Math.max(0, Math.min(10, Math.floor(g.total * 10 / g.target + 1e-9))) : 0;

// The next 10% of a goal: which one it is, how many are still to go, and how far through this tenth you are.
function nextTenth(g) {
  const lvl = medalLevel(g);
  if (!g || g.phase !== "active" || lvl >= 10) return null;
  // The marks fall on whole numbers for a goal counted in whole numbers, on hundredths once decimals are in it.
  const q = Number.isInteger(g.target) && Number.isInteger(g.total) ? 1 : 100;
  const mark = (k) => Math.ceil(g.target * k / 10 * q - 1e-6) / q;
  const at = mark(lvl + 1), from = mark(lvl);
  return { pct: (lvl + 1) * 10, toGo: round2(Math.max(0, at - g.total)), frac: at > from ? Math.min(1, Math.max(0, (g.total - from) / (at - from))) : 0 };
}

// What today has to bring, held steady all day: the remaining days share what was left this morning.
function dayQuota(g, todayN) {
  if (!g || g.phase !== "active") return 0;
  const before = round2(Math.max(0, g.total - todayN));
  const q = [g.target, before, todayN].every(Number.isInteger) ? 1 : 10;   // tenths once decimals are in it
  return Math.max(1, Math.ceil((g.target - before) / g.daysLeft * q - 1e-9)) / q;
}

// The biggest day so far; `before` is the best of the days that came earlier than today.
function bestDay(days, today) {
  let n = 0, date = "", before = 0, prior = 0;
  for (const [d, v] of days) {
    if (d > today || !(v > 0)) continue;
    if (v > n || (v === n && d > date)) { n = v; date = d; }
    if (d < today) { before = Math.max(before, v); prior++; }
  }
  return { n, date, before, prior };
}

const REP_LOOKS = { "goal-pushups": ["💪", "var(--c-cardio)"], "goal-pullups": ["🧗", "var(--c-timed)"], "goal-squats": ["🦵", "var(--c-bodyweight)"] };
const SPARE_COLORS = ["var(--warn)", "#ff7eb6", "var(--success)", "var(--c-bodyweight)", "var(--c-timed)", "var(--c-cardio)"];
function repLook(goal) {
  if (REP_LOOKS[goal.id]) return REP_LOOKS[goal.id];
  let h = 0;
  for (const ch of String(goal.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ["🎯", SPARE_COLORS[h % SPARE_COLORS.length]];
}

function stepDays(plan, today, todaySteps) {
  const days = new Map();
  for (let d = plan.start, i = 0; d < today && d <= plan.end && i < 800; d = addDaysISO(d, 1), i++) {
    const n = calSteps(stepsFor(d), d);
    if (n) days.set(d, n);
  }
  if (todaySteps > 0 && today >= plan.start && today <= plan.end) days.set(today, todaySteps);
  return days;
}

// Every goal as one record: its figures, today's count and the days behind them.
function goalSnapshots(today = todayISO()) {
  const out = [];
  const v = stepView(), plan = state.settings.stepLongGoal;
  if (v.longGoal && plan) {
    out.push({
      key: `steps:${plan.target}:${plan.start}:${plan.end}`, card: "steps", name: "Steps", emoji: "👣", color: "var(--accent)",
      g: v.longGoal, todayN: v.todaySteps || 0, days: stepDays(plan, today, v.todaySteps || 0),
      provisional: !!stepBridge() && !nativeSteps,           // the phone hasn't answered yet
    });
  }
  for (const goal of activeGoals()) {
    const r = repGoalView(goal, today);
    if (!r.g) continue;
    const [emoji, color] = repLook(goal);
    out.push({ key: goal.id, card: goal.id, name: goal.name, emoji, color, g: r.g, todayN: r.todayN, days: r.days });
  }
  return out;
}

/* ───────── XP ─────────
   A ring that closes pays XP once for its day, and a day on which every ring closed pays a bonus.
   Payments are entries (id "xp:<day>:<ring>", so two devices that notice the same ring write the
   same entry) and so is spending; the balance is what was paid minus what was spent. An entry never
   changes once written, so editing a goal later cannot move XP that was already earned. */
const XP_RING = 10, XP_DAY = 10;
const xpSum = (list, field) => list.reduce((a, e) => a + (Number(e[field]) || 0), 0);
const xpBalance = () => xpSum(state.xpEarned, "xp") - xpSum(state.xpSpent, "cost");
const xpOn = (from, to = from) => xpSum(state.xpEarned.filter(e => e.date >= from && e.date <= to), "xp");
// What a ring pays: the amount typed in for it, else the standard one. A ring is "steps", a goal's id,
// or "day" for the bonus.
const xpValue = (key) => {
  const v = state.settings.xpValues?.[key];
  return Number.isInteger(v) && v >= 0 ? v : key === "day" ? XP_DAY : XP_RING;
};

// The rings that asked something of a day, and whether each closed. Today's come from the snapshots the
// Today row draws; an earlier day is worked out again from what was counted then. A goal finished that day
// counts as closed: its daily quota stops the moment it is done.
function xpRings(date) {
  const out = { list: [], pending: false };
  const add = (key, name, g, n) => {
    const q = dayQuota(g, n);
    const finished = !!g && g.phase === "reached" && n > 0 && round2(g.total - n) < g.target;
    if (q > 0 || finished) out.list.push({ key, name, closed: finished || n >= q });
  };
  if (date === todayISO()) {
    for (const s of goalSnapshots(date)) { if (s.provisional) out.pending = true; else add(s.card, s.name, s.g, s.todayN); }
  } else {
    if (state.settings.stepLongGoal) add("steps", "Steps", longGoalFromState(date), calSteps(stepsFor(date), date) || 0);
    for (const goal of state.goals) {
      if (goal.endedOn && date >= goal.endedOn) continue;          // an ended goal asks nothing of the day it ended or after
      const r = repGoalView(goal, date);
      add(goal.id, goal.name, r.g, r.todayN);
    }
  }
  return out;
}

// Pays what a day has earned and has not been paid yet; returns what was paid just now. An entry he removed stays removed.
function xpPay(date) {
  const { list, pending } = xpRings(date), paid = [];
  const pay = (key, name) => {
    const id = `xp:${date}:${key}`, xp = xpValue(key);
    if (!(xp > 0) || state.deletedXp[id] || state.xpEarned.some(e => e.id === id)) return;
    state.xpEarned.push({ id, date, key, name, xp, updatedAt: Date.now() });
    paid.push({ key, name, xp });
  };
  for (const r of list) if (r.closed) pay(r.key, r.name);
  if (!pending && list.length >= 2 && list.every(r => r.closed)) pay("day", "All rings closed");
  return paid;
}

// The last three days are looked at again now and then, so steps that reached Health late still pay.
// Nothing before xpSince is ever paid, and a day older than three is settled.
let xpCaughtUp = 0;
function xpCatchUp() {
  const now = Date.now(), today = todayISO();
  if (now - xpCaughtUp < 60000) return 0;
  xpCaughtUp = now;
  let n = 0;
  for (let back = 3; back >= 1; back--) {
    const day = addDaysISO(today, -back);
    if (day >= (state.xpSince || today)) n += xpPay(day).length;
  }
  return n;
}

// ── Noticing: medals earned, rings closed, best days ──
// state.cheers[key] remembers what each goal was last cheered for. A goal seen for the first
// time is only noted down, so nothing already done gets celebrated after the fact.
let cheersTimer = 0;
function scheduleCheers(ms = 1200) {
  clearTimeout(cheersTimer);
  cheersTimer = setTimeout(checkCheers, ms);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) scheduleCheers(800); });

const medalEvent = (s, lvl) => ({
  weight: lvl === 10 ? 6 : lvl === 5 ? 5 : 3, s, emoji: medalEmoji(lvl),
  title: lvl === 10 ? `${s.name} complete` : lvl === 5 ? `${s.name} halfway` : `${s.name} ${lvl * 10}%`,
  sub: `${MEDAL_LINES[lvl]} · ${fmt(s.g.total, 2)} of ${fmt(s.g.target, 2)}`,
  short: `${s.name} ${lvl * 10}%`,
});
const xpNote = (xp) => xp ? ` · +${fmt(xp)} XP` : "";
const ringEvent = (s, xp) => ({ weight: 1, s, emoji: s.emoji, title: `${s.name} ring closed`, sub: `${fmt(s.todayN, 2)} today${xpNote(xp)}`, short: `${s.name} ring` });
const bestEvent = (s, b) => ({ weight: 2, s, emoji: "⭐", title: "New best day", sub: `${s.name} · ${fmt(b.n, 2)}, was ${fmt(b.before, 2)}`, short: `${s.name} best day` });
const dayEvent = (rings, xp) => ({ weight: 4, s: null, emoji: "🎉", title: "All rings closed", sub: `${rings} of ${rings} today${xpNote(xp)}`, short: "all rings" });

function checkCheers(quiet = false) {
  clearTimeout(cheersTimer);
  if (document.hidden) return [];
  const today = todayISO(), now = Date.now();
  const notes = (state.cheers ||= {});
  const events = [];
  const paid = new Map(xpPay(today).map(p => [p.key, p.xp]));       // XP for the rings closed today
  const late = xpCatchUp();                                         // and for the last days, if they went unnoticed
  let changed = paid.size > 0 || late > 0, rings = 0, closedRings = 0;
  const touch = (n) => { n.at = now; changed = true; };
  for (const s of goalSnapshots(today)) {
    if (s.provisional) continue;
    const lvl = medalLevel(s.g), quota = dayQuota(s.g, s.todayN);
    const closed = quota > 0 && s.todayN >= quota;
    if (quota > 0) { rings++; if (closed) closedRings++; }
    const best = bestDay(s.days, today);
    const record = best.date === today && best.n > best.before && best.before > 0 && best.prior >= 3;
    const n = notes[s.key];
    if (!n) { notes[s.key] = { lvl, ring: closed ? today : "", best: record ? today : "", at: now }; changed = true; continue; }
    if (lvl > n.lvl) events.push(medalEvent(s, lvl));
    if (lvl !== n.lvl) { n.lvl = lvl; touch(n); }
    if (closed && n.ring !== today) { events.push(ringEvent(s, paid.get(s.card))); n.ring = today; touch(n); }
    else if (!closed && n.ring === today) { n.ring = ""; touch(n); }
    if (record && n.best !== today) { events.push(bestEvent(s, best)); n.best = today; touch(n); }
  }
  const allClosed = rings >= 2 && closedRings === rings, day = notes.day;
  if (!day) { notes.day = { ring: allClosed ? today : "", at: now }; changed = true; }
  else if (allClosed && day.ring !== today) { events.push(dayEvent(rings, paid.get("day"))); day.ring = today; touch(day); }
  else if (!allClosed && day.ring === today) { day.ring = ""; touch(day); }
  if (changed) saveState();
  if (paid.size || late) renderGoalsIfIdle();
  if (!quiet) cheer(events);
  return events;
}

// Where a celebration should burst from: the thing that earned it, if it's on screen
function cheerSpot(ev) {
  const at = (el) => { const r = el?.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
  const el = !ev.s ? null
    : ev.weight === 1 ? $(`#view-goals.active [data-ring="${ev.s.card}"] .td-dial`)
    : $(`#view-goals.active [data-goal="${ev.s.card}"] .gc-ring`) || (ev.s.card === "steps" ? $("#view-steps.active #goal-card .gc-ring") : null);
  return at(el) || { x: innerWidth / 2, y: innerHeight * 0.4 };
}

function cheer(events) {
  if (!events.length) return;
  events.sort((a, b) => b.weight - a.weight);
  const top = events[0], big = top.weight >= 4;
  const extra = events.slice(1).map(e => e.short).join(" · ");
  showCheer({ emoji: top.emoji, title: top.title, sub: [top.sub, extra].filter(Boolean).join(" · "), big });
  haptic(big ? "burst" : "success");
  const colors = [resolveColor(top.s?.color), ...confetti.COLORS].filter(Boolean);
  if (big) {                                                 // cannons from both edges
    const n = top.weight === 6 ? 110 : top.weight === 5 ? 80 : 60;
    confetti.burst({ x: 0, y: innerHeight * 0.62, count: n, power: 1.25, aim: -Math.PI / 2 + 0.7, spread: 0.9, colors });
    confetti.burst({ x: innerWidth, y: innerHeight * 0.62, count: n, power: 1.25, aim: -Math.PI / 2 - 0.7, spread: 0.9, colors });
    if (top.weight === 6) setTimeout(() => confetti.burst({ ...cheerSpot(top), count: 100, power: 1.1, spread: 2.6, colors }), 380);
  } else {
    confetti.burst({ ...cheerSpot(top), count: top.weight === 3 ? 70 : top.weight === 2 ? 46 : 30, power: top.weight === 3 ? 1 : 0.75, colors });
  }
}

// Tapping a percentage plays back the last medal won
function replayMedal(card) {
  const s = goalSnapshots().find(x => x.card === card), lvl = s ? medalLevel(s.g) : 0;
  if (lvl < 1) { haptic("tick"); return; }
  cheer([medalEvent(s, lvl)]);
}

// Per-day figures: whole numbers for steps; tenths for rep goals, where 5.2 a day is a
// different ask from 6. Rounded up, since that's the least that finishes on time.
const fmtPerDay = (x) => x >= 100 ? fmt(Math.ceil(x - 1e-9)) : fmt(Math.ceil(x * 10 - 1e-9) / 10, 1);

// ── The card both kinds of goal share ──
const svgKey = (s) => String(s).replace(/[^\w-]/g, "");

// A ring of ten segments, one for each 10%: a single arc with ten small gaps cut out of it.
function segRingSVG(rk, frac) {
  const R = 40, C = 2 * Math.PI * R, id = `sg-${svgKey(rk)}`;
  let gaps = "";
  for (let k = 0; k < 10; k++) {
    const a = k * Math.PI / 5, c = Math.cos(a), s = Math.sin(a);
    gaps += `<line x1="${(50 + 30 * c).toFixed(2)}" y1="${(50 + 30 * s).toFixed(2)}" x2="${(50 + 50 * c).toFixed(2)}" y2="${(50 + 50 * s).toFixed(2)}"/>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><g stroke="#000" stroke-width="3.4">${gaps}</g></mask></defs><g mask="url(#${id})"><circle class="trk" cx="50" cy="50" r="${R}"/><circle class="arc${frac > 0 ? "" : " zero"}" cx="50" cy="50" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - frac)).toFixed(1)}" data-dial="${frac.toFixed(4)}" data-rk="${rk}"/></g></svg>`;
}

// A bar for each day of a goal's last month, with its daily average as a dashed line. The shape
// stretches to the card, so there is no text in it.
function miniBarsSVG(list, avg) {
  const W = 300, H = 44, n = list.length, sw = W / Math.max(n, 14), bw = Math.max(1.5, sw * 0.62), today = todayISO();
  const top = Math.max(1, avg || 0, ...list.map(x => x.n));
  const bars = list.map((d, i) => {
    const h = d.n > 0 ? Math.max(3, (H - 6) * d.n / top) : 2;
    return `<rect class="${d.n > 0 ? "on" : "off"}${d.date === today ? " now" : ""}" x="${(i * sw + (sw - bw) / 2).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="1"/>`;
  }).join("");
  const y = avg > 0 ? (H - (H - 6) * avg / top).toFixed(1) : null;
  return `<svg class="gc-bars" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${bars}${y ? `<line class="avg" x1="0" x2="${W}" y1="${y}" y2="${y}"/>` : ""}</svg>`;
}

// Steps work in whole numbers and have a meter from the plan's starting average down to the
// daily goal; rep goals work in tenths. `days` (date -> count) draws the last month as bars.
function goalCardHTML(g, { title, unit = "", floor = null, decimals = false, todayN = 0, card = "", surface = "goals", color = "var(--accent)", days = null, compact = false } = {}) {
  const done = g.phase === "reached";
  const rk = (field) => `${surface}|${card}|${field}`;
  const pct = Math.floor(Math.min(g.percent, 9.99) * 100 + 1e-9);
  const frac = Math.max(0, Math.min(1, g.total / g.target));
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const perDayText = (x) => decimals ? fmtPerDay(x) : fmt(x);
  const tile = (label, value, cls = "") => `<div class="d-tile"><span>${label}</span><strong class="${cls}">${value}</strong></div>`;
  const elapsed = g.phase === "upcoming" ? 0 : g.phase === "ended" ? g.totalDays : g.totalDays - g.daysLeft + 1;
  const avg = elapsed > 0 ? g.total / elapsed : 0;
  const avgText = decimals ? fmt(Math.round(avg * 10) / 10, 1) : fmt(Math.round(avg));
  let note = "", noteCls = "", need = "", tiles = "";
  if (g.phase === "upcoming") {
    note = `Starts in ${plural(g.startsIn, "day")}`;
    tiles = tile(g.startsIn === 1 ? "Day to start" : "Days to start", g.startsIn) + tile("Per day", perDayText(decimals ? g.need : g.perDay)) + tile("Days", g.totalDays);
  } else if (g.phase === "reached") {
    note = "Goal reached"; noteCls = "good";
    tiles = tile("Over by", fmt(g.total - g.target, 2), "good") + tile("Today", fmt(todayN, 2)) + tile(g.daysLeft === 1 ? "Day left" : "Days left", g.daysLeft);
  } else if (g.phase === "ended") {
    note = `${fmt(g.target - g.total, 2)} short`; noteCls = "bad";
    tiles = tile("Short by", fmt(g.target - g.total, 2), "bad") + tile("Daily average", avgText) + tile("Days", g.totalDays);
  } else {
    note = `${fmt(g.target - g.total, 2)} to go`;
    tiles = tile("Today", fmt(todayN, 2)) + tile("Daily average", avgText) + tile(g.daysLeft === 1 ? "Day left" : "Days left", g.daysLeft);
    // What each remaining day needs, and how far that has moved from the plan's even average.
    const shownNeed = decimals ? Math.ceil(g.need * 10 - 1e-9) / 10 : g.perDay;
    const shownPlan = decimals ? Math.ceil(g.target / g.totalDays * 10 - 1e-9) / 10 : Math.ceil(g.target / g.totalDays);
    const lowered = decimals ? Math.round((shownPlan - shownNeed) * 10) / 10 : shownPlan - shownNeed;
    const delta = lowered === 0 ? "" : `<span class="lg-delta ${lowered > 0 ? "good" : "warn"}">${lowered > 0 ? "▼" : "▲"} ${fmt(Math.abs(lowered), decimals ? 1 : 0)}</span>`;
    let meter = "";
    if (floor != null) {   // …and how much further it has to fall to reach the daily goal
      const span = shownPlan - floor, atGoal = g.perDay <= floor;
      const f = span > 0 ? (atGoal ? 1 : Math.min(1, Math.max(0, lowered / span))) : null;
      if (f !== null) meter = `
        <div class="lg-meter"><em>${fmt(shownPlan)}</em>
          <div class="wk-bar${atGoal ? " good" : ""}"><i style="width:${f > 0 ? Math.max(2, f * 100).toFixed(1) : 0}%"></i></div>
          <em>${fmt(floor)}${atGoal ? " ✓" : ""}</em></div>`;
    }
    need = `<div class="lg-need"><div class="lg-need-top"><span class="d-kicker">Needed each day</span>${delta}</div><div class="lg-need-main"><strong>${perDayText(decimals ? g.need : g.perDay)}</strong><span>${unit ? `${unit} a day` : "a day"} · ${plural(g.daysLeft, "day")} left</span></div>${meter}</div>`;
  }
  const nx = nextTenth(g);
  const next = nx ? `<div class="gc-next"><div class="gc-next-top"><span>Next <b>${nx.pct}%</b></span><strong>${fmt(nx.toGo, 2)} to go</strong></div><div class="gc-next-bar"><i style="width:${(nx.frac * 100).toFixed(1)}%"></i></div></div>` : "";
  let bars = "";
  if (days && !compact && g.phase !== "upcoming") {
    const today = todayISO(), month = addDaysISO(today, -29);
    const from = g.start > month ? g.start : month, to = today < g.end ? today : g.end;
    if (to >= from) bars = `<div class="gc-chart" data-grow data-rk="${rk("bars")}">${miniBarsSVG(DashMath.range(days, from, to), avg)}</div>`;
  }
  return `
    <div class="gc" style="--c:${done ? "var(--success)" : color}">
      <div class="lg-head"><strong>${title}</strong><span>${longDate(g.start)} – ${longDate(g.end)}</span></div>
      <div class="gc-main">
        <div class="gc-ring${done ? " done" : ""}">${segRingSVG(rk("ring"), frac)}<span class="gc-pct" data-replay="${card}" data-roll="${pct}" data-fmt="pct" data-rk="${rk("pct")}">${pct}%</span></div>
        <div class="gc-nums">
          <strong class="gc-total" data-roll="${g.total}" data-rk="${rk("total")}">${fmt(g.total, 2)}</strong>
          <span class="gc-of">of ${fmt(g.target, 2)}</span>
          <em class="gc-note ${noteCls}">${note}</em>
        </div>
      </div>
      ${next}
      ${need}
      ${bars}
      ${compact ? "" : `<div class="d-tiles three">${tiles}</div>`}
    </div>`;
}

function renderLongGoal(g, floor = state.settings.stepGoal || 10000, v = null) {
  const wrap = $("#goal-card-wrap"), host = $("#goal-card");
  if (!wrap || !host) return;
  wrap.classList.toggle("hidden", !g);
  const plan = state.settings.stepLongGoal;
  const todaySteps = v?.todaySteps || 0;
  paint(host, g ? goalCardHTML(g, {
    title: `${fmt(g.target)} steps`, unit: "steps", floor, todayN: todaySteps, card: "steps", surface: "steps", compact: true,
    days: plan ? stepDays(plan, v?.today || todayISO(), todaySteps) : null,
  }) : "", true);
}

/* ───────── Goals ───────── */
// Rep-count goals (push-ups, pull-ups, squats…): a total between two dates, tallied by hand
// each time. They use the same card as the step goal; "per day" is what the remaining days need.
let goalEditing = null;               // id of the goal whose editor is open
const goalHistoryOpen = new Set();    // ids whose history list is showing

// "1500", "1,500", "2.5", "1.5k", "2m"; a comma is the decimal mark where that is the custom
const DECIMAL_COMMA = (1.5).toLocaleString().includes(",");
function parseTarget(txt) {
  const raw = String(txt).trim().toLowerCase();
  const m = (DECIMAL_COMMA ? raw.replace(/\./g, "").replace(",", ".") : raw.replace(/,/g, "")).match(/^(\d*\.?\d+)\s*([km])?/);
  return m ? round2(parseFloat(m[1]) * ({ k: 1e3, m: 1e6 }[m[2]] || 1)) : 0;
}

// "Push-ups", "Push Ups" and "Push Up" are one movement
const goalKey = (name) => exNameKey(name).replace(/\bups\b/g, "up");

// Reps of the exercises a goal counts, one row per workout inside its dates, finished or
// still in progress, so a set counts the moment it's logged.
function workoutRepsFor(goal) {
  const keys = new Set((goal.counts || []).map(goalKey));
  if (!keys.size) return [];
  const keyById = new Map(state.exercises.map(e => [e.id, goalKey(e.name)]));
  const out = [];
  for (const w of state.workouts) {
    if (w.date < goal.start || w.date > goal.end) continue;
    let n = 0;
    for (const e of w.entries || []) {
      if (!keys.has(keyById.get(e.exerciseId))) continue;
      for (const set of e.sets || []) { const r = parseNum(set.reps); if (r > 0) n += r; }
    }
    if (n > 0) out.push({ workoutId: w.id, date: w.date, n: round2(n), at: w.createdAt || 0 });
  }
  return out;
}

function repGoalView(goal, today = todayISO()) {
  let done = 0, todayN = 0;
  const days = new Map();                                // reps per day, tallies and workouts together
  const count = (date, n) => {
    days.set(date, round2((days.get(date) || 0) + n));
    if (date < today) done = round2(done + n); else if (date === today) todayN = round2(todayN + n);
  };
  for (const t of state.tallies) if (t.goalId === goal.id && t.date >= goal.start && t.date <= goal.end) count(t.date, t.n);
  const workouts = workoutRepsFor(goal);
  for (const w of workouts) count(w.date, w.n);
  return { g: longGoalProgress(goal, today, done, todayN), todayN, workouts, days };
}

function addTally(goalId, n) {
  n = round2(Number(n));
  if (!activeGoals().some(g => g.id === goalId) || !(n > 0) || n > 100000) return 0;
  const now = Date.now();
  state.tallies.push({ id: uid(), goalId, date: todayISO(), n, at: now, updatedAt: now });
  saveState();
  return n;
}

function deleteTally(id) {
  const i = state.tallies.findIndex(t => t.id === id);
  if (i < 0) return;
  state.tallies.splice(i, 1);
  state.deletedTallies[id] = Date.now();
  saveState();
}

function removeGoal(id) {
  const now = Date.now();
  for (const t of state.tallies) if (t.goalId === id) state.deletedTallies[t.id] = now;
  state.tallies = state.tallies.filter(t => t.goalId !== id);
  state.goals = state.goals.filter(g => g.id !== id);
  state.pastStepGoals = state.pastStepGoals.filter(g => g.id !== id);
  state.deletedGoals[id] = now;
  if (goalEditing === id) goalEditing = null;
  goalHistoryOpen.delete(id);
  saveState();
}

const repTime = (ms) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/* ───────── Ended goals ─────────
   Ending a goal keeps it and everything counted toward it up to that day, and moves it to Past
   goals. A rep goal is marked where it is (endedOn). The step goal lives in settings, so ending
   it leaves a record behind in state.pastStepGoals. */
const activeGoals = () => state.goals.filter(g => !g.endedOn);

// The last day an ended goal counts: the day it was ended, held inside its own dates.
const goalLastDay = (g) => {
  const last = g.endedOn < g.end ? g.endedOn : g.end;
  return last < g.start ? g.start : last;
};

function endGoal(id) {
  const goal = state.goals.find(g => g.id === id);
  if (!goal || goal.endedOn) return;
  goal.endedOn = todayISO();
  goal.updatedAt = Date.now();
  if (goalEditing === id) goalEditing = null;
  goalHistoryOpen.delete(id);
  saveState();
  checkCheers(true);                 // fewer goals can close the day's rings: nothing to celebrate
}

function endStepGoal() {
  const plan = state.settings.stepLongGoal;
  if (!plan) return null;
  const record = { id: uid(), target: plan.target, start: plan.start, end: plan.end, endedOn: todayISO(),
                   total: stepView().longGoal?.total || 0, updatedAt: Date.now() };
  state.pastStepGoals.push(record);
  state.settings.stepLongGoal = null;
  saveState();
  syncLongGoalFields();
  refreshSteps();
  checkCheers(true);
  return record.id;
}

// Back among the running goals, exactly as it was. A step goal can only come back while no other is set.
function resumeGoal(id) {
  const goal = state.goals.find(g => g.id === id);
  if (goal) {
    delete goal.endedOn;
    goal.updatedAt = Date.now();
    saveState();
  } else {
    const past = state.pastStepGoals.find(g => g.id === id);
    if (!past || state.settings.stepLongGoal) return;
    state.settings.stepLongGoal = { target: past.target, start: past.start, end: past.end };
    state.pastStepGoals = state.pastStepGoals.filter(g => g.id !== id);
    state.deletedGoals[id] = Date.now();
    saveState();
    syncLongGoalFields();
    refreshSteps();
  }
  goalHistoryOpen.delete(id);
  checkCheers(true);
}

/* ───────── Friends: what this person shows, and taking on a friend's goal ─────────
   Steps, workouts and running goals only, and only what Goals > Friends leaves switched on.
   Never weight, food, health readings or XP. */
function sharedProgress() {
  const today = todayISO(), share = state.settings.share || {}, v = stepView();
  const out = { asOf: today, steps: null, workouts: null, goals: [] };
  if (share.steps !== false && (v.todaySteps > 0 || v.last14.some(d => d.hasData)))
    out.steps = { today: v.todaySteps || 0, goal: v.goal, streak: v.streak };
  if (share.workouts !== false) out.workouts = { week: workoutsThisWeek(), goal: v.workoutGoal };
  const plan = state.settings.stepLongGoal;
  if (plan && v.longGoal && share.goals?.steps !== false)
    out.goals.push({ kind: "steps", target: plan.target, start: plan.start, end: plan.end, done: v.longGoal.total, today: v.todaySteps || 0 });
  for (const goal of activeGoals()) {
    if (share.goals?.[goal.id] === false) continue;
    const r = repGoalView(goal, today);
    if (r.g) out.goals.push({ kind: "reps", name: goal.name, target: goal.target, start: goal.start, end: goal.end, counts: goal.counts || [], done: r.g.total, today: r.todayN });
  }
  return out;
}
// A friend's running goal can be taken on: a rep goal of a name not already here, or their step total if none is set.
function canCopySharedGoal(g) {
  if (!g || !(Number(g.target) > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(g.end || "") || g.end < todayISO()) return false;
  if (g.kind === "steps") return !state.settings.stepLongGoal;
  return !!String(g.name || "").trim() && !activeGoals().some(x => goalKey(x.name) === goalKey(g.name));
}
function copySharedGoal(g) {
  if (!canCopySharedGoal(g)) return false;
  const today = todayISO();
  if (g.kind === "steps") {
    state.settings.stepLongGoal = { target: Math.round(Number(g.target)), start: today, end: g.end };
    saveState();
    syncLongGoalFields();
    refreshSteps();
  } else {
    const counts = (Array.isArray(g.counts) ? g.counts : []).slice(0, 20).map(c => String(c).slice(0, 60));
    state.goals.push({ id: uid(), name: String(g.name).trim().slice(0, 60), target: round2(Number(g.target)), counts, start: today, end: g.end, updatedAt: Date.now() });
    saveState();
  }
  return true;
}
window.sharedProgress = sharedProgress;
window.canCopySharedGoal = canCopySharedGoal;
window.copySharedGoal = copySharedGoal;
window.openFriends = () => { goalsSeg = "friends"; showView("goals"); };

// Every ended goal with what was counted toward it, the most recently ended first.
function pastGoals() {
  const reps = state.goals.filter(g => g.endedOn).map(goal => {
    const last = goalLastDay(goal);
    const r = repGoalView({ ...goal, end: last }, addDaysISO(last, 1));
    const days = new Map([...r.days].filter(([d]) => d <= goal.endedOn));
    return { goal, kind: "reps", name: goal.name, color: repLook(goal)[1], unit: "reps", days,
             workouts: r.workouts.filter(w => w.date <= goal.endedOn), total: round2([...days.values()].reduce((a, n) => a + n, 0)) };
  });
  const steps = state.pastStepGoals.map(goal => {
    const last = goalLastDay(goal);
    const days = stepDays({ start: goal.start, end: last }, addDaysISO(last, 1), 0);
    const counted = [...days.values()].reduce((a, n) => a + n, 0);
    return { goal, kind: "steps", name: `${fmt(goal.target)} steps`, color: "var(--accent)", unit: "steps", days, workouts: [],
             total: Math.max(counted, goal.total || 0) };      // what it showed when ended, if days are no longer stored
  });
  return [...reps, ...steps].sort((a, b) => b.goal.endedOn.localeCompare(a.goal.endedOn) || (b.goal.updatedAt || 0) - (a.goal.updatedAt || 0));
}

// The entries behind a goal, newest first. A running goal's own entries can be deleted.
function goalEntries(goalId, workouts) {
  const mine = state.tallies.filter(t => t.goalId === goalId).sort((a, b) => (b.at || 0) - (a.at || 0));
  return [...mine.map(t => ({ ...t, kind: "tally" })), ...workouts.map(w => ({ ...w, id: w.workoutId, kind: "workout" }))]
    .sort((a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0));
}
function goalHistoryHTML(entries, editable) {            // a running card shows the latest 30; a past goal, its whole record
  return `<div class="gl-hist">
    ${(editable ? entries.slice(0, 30) : entries).map(h => h.kind === "workout"
      ? `<button class="gl-row gl-row-link" data-gl-open="${h.id}"><span>${prettyDate(h.date)} · Workout</span><strong>+${h.n}</strong><span class="gl-chev">›</span></button>`
      : `<div class="gl-row"><span>${prettyDate(h.date)} · ${repTime(h.at)}</span><strong>+${h.n}</strong>${editable ? `<button class="gl-x" data-gl-del="${h.id}" aria-label="Delete entry">×</button>` : ""}</div>`).join("")}
  </div>`;
}

function pastGoalHTML(p) {
  const { goal, days, total } = p, id = goal.id, last = goalLastDay(goal);
  const marks = DashMath.tenths(days, goal.target);
  const reached = total >= goal.target;
  const pct = Math.floor(Math.min(total / goal.target, 9.99) * 100 + 1e-9);
  const best = bestDay(days, last);
  const logged = [...days.values()].filter(n => n > 0).length;
  const span = daysBetweenISO(goal.start, last) + 1;
  const avg = total / Math.max(1, span);
  const entries = p.kind === "reps" ? goalEntries(id, p.workouts).filter(h => h.date >= goal.start && h.date <= last) : [];
  const canResume = p.kind === "reps" || !state.settings.stepLongGoal;
  const bars = logged ? `<div class="gc-chart" data-grow data-rk="past|${id}|bars">${miniBarsSVG(DashMath.range(days, goal.start, last), avg)}</div>` : "";
  const note = reached ? `Reached ${longDate(marks.length === 10 ? marks[9].date : last)}` : `Ended ${longDate(goal.endedOn)}`;
  return `
    <div class="card gl-card pg-card" data-past="${id}">
      <div class="gc" style="--c:${reached ? "var(--success)" : p.color}">
        <div class="lg-head"><strong>${escapeHtml(p.name)}</strong><span>${longDate(goal.start)} – ${longDate(last)}</span></div>
        <div class="gc-main">
          <div class="gc-ring${reached ? " done" : ""}">${segRingSVG(`past|${id}|ring`, Math.max(0, Math.min(1, total / goal.target)))}<span class="gc-pct">${pct}%</span></div>
          <div class="gc-nums">
            <strong class="gc-total">${fmt(total, 2)}</strong>
            <span class="gc-of">of ${fmt(goal.target, 2)} by ${longDate(goal.end)}</span>
            <em class="gc-note${reached ? " good" : ""}">${note}</em>
          </div>
        </div>
        ${bars}
        <div class="d-tiles three">
          ${dTile("Best day", best.n ? fmt(best.n, 2) : "—", { sub: best.n ? longDate(best.date) : "" })}
          ${dTile("Days logged", fmt(logged), { sub: `of ${fmt(span)}` })}
          ${dTile("Daily average", p.kind === "steps" ? fmt(Math.round(avg)) : fmt(Math.round(avg * 10) / 10, 1))}
        </div>
        ${marks.length ? `<div class="pg-marks">${marks.map(m => `<span><b>${m.pct}%</b>${longDate(m.date)}</span>`).join("")}</div>` : ""}
      </div>
      <div class="gl-foot">
        ${entries.length ? `<button class="gl-link dim" data-gl-hist="${id}">History ${goalHistoryOpen.has(id) ? "▾" : "▸"}</button>` : "<span></span>"}
        <span class="gl-foot-right">
          <button class="gl-link dim" data-gl-remove="${id}">Delete</button>
          ${canResume ? `<button class="gl-link" data-gl-resume="${id}">Resume</button>` : ""}
        </span>
      </div>
      ${entries.length && goalHistoryOpen.has(id) ? goalHistoryHTML(entries, false) : ""}
    </div>`;
}

function repGoalHTML(goal) {
  const { g, todayN, workouts, days } = repGoalView(goal);
  const mine = state.tallies.filter(t => t.goalId === goal.id).sort((a, b) => (b.at || 0) - (a.at || 0));
  const history = goalEntries(goal.id, workouts);
  const recent = [];                                    // the amounts he uses most recently, as one-tap buttons
  for (const t of mine) { if (!recent.includes(t.n)) recent.push(t.n); if (recent.length === 3) break; }
  for (const n of [10, 20, 5]) if (recent.length < 3 && !recent.includes(n)) recent.push(n);   // so the first tap is one tap
  const last = mine[0];
  const name = escapeHtml(goal.name);
  const editing = goalEditing === goal.id;
  const showHistory = goalHistoryOpen.has(goal.id);
  const body = g ? goalCardHTML(g, { title: name, unit: "reps", decimals: true, todayN, card: goal.id, color: repLook(goal)[1], days })
                 : `<div class="lg-head"><strong>${name}</strong></div>`;
  const field = (key, label, value, attrs = "") =>
    `<label class="col"><span class="label">${label}</span><input ${attrs} data-gl-field="${key}" data-id="${goal.id}" value="${escapeHtml(value)}"></label>`;
  return `
    <div class="card gl-card" data-goal="${goal.id}">
      ${body}
      <div class="gl-add">
        <input type="number" inputmode="decimal" min="0" step="any" placeholder="Reps" data-gl-input="${goal.id}" aria-label="Reps to add to ${name}">
        <button class="btn btn-primary" data-gl-add="${goal.id}">Add</button>
      </div>
      ${recent.length ? `<div class="gl-chips">${recent.map(n => `<button class="gl-chip" data-gl-quick="${goal.id}" data-n="${n}">+${n}</button>`).join("")}</div>` : ""}
      ${last && last.date === todayISO() ? `<div class="gl-last"><span>+${last.n} · ${repTime(last.at)}</span><button class="gl-link" data-gl-del="${last.id}">Undo</button></div>` : ""}
      <div class="gl-foot">
        ${history.length ? `<button class="gl-link dim" data-gl-hist="${goal.id}">History ${showHistory ? "▾" : "▸"}</button>` : "<span></span>"}
        <span class="gl-foot-right">
          <button class="gl-link dim" data-gl-end="${goal.id}">End goal</button>
          <button class="gl-link" data-gl-edit="${goal.id}">${editing ? "Done" : "Edit"}</button>
        </span>
      </div>
      ${history.length && showHistory ? goalHistoryHTML(history, true) : ""}
      ${editing ? `<div class="gl-edit">
        ${field("name", "Name", goal.name, 'type="text"')}
        ${field("target", "Target", fmt(goal.target, 2), 'type="text" inputmode="decimal"')}
        <div class="row">
          ${field("start", "Starts", goal.start, 'type="date"')}
          ${field("end", "Ends", goal.end, 'type="date"')}
        </div>
        <div>
          <span class="label">Counts reps from</span>
          <div class="gl-tags">
            ${(goal.counts || []).map(n => `<span class="gl-tag">${escapeHtml(n)}<button class="gl-x" data-gl-uncount="${goal.id}" data-name="${escapeHtml(n)}" aria-label="Remove ${escapeHtml(n)}">×</button></span>`).join("")}
            <button class="gl-chip" data-gl-count-add="${goal.id}">＋ Exercise</button>
          </div>
        </div>
        <button class="btn btn-ghost danger" data-gl-remove="${goal.id}">Remove goal</button>
      </div>` : ""}
    </div>`;
}

// Today's rings: one per goal still running, filling toward what today has to bring
const dialNum = (n) => n >= 10000 ? `${(Math.floor(n / 100) / 10).toString().replace(/\.0$/, "")}k` : fmt(n, 2);

function todayStripHTML(snaps) {
  const live = snaps.filter(s => dayQuota(s.g, s.todayN) > 0);
  if (!live.length) return "";
  const R = 26, C = 2 * Math.PI * R;
  const closed = live.filter(s => s.todayN >= dayQuota(s.g, s.todayN)).length;
  const dial = (s) => {
    const quota = dayQuota(s.g, s.todayN), p = Math.min(1, s.todayN / quota), done = s.todayN >= quota;
    return `<button type="button" class="td-ring${done ? " closed" : ""}" data-ring="${s.card}" style="--c:${s.color}" aria-label="${escapeHtml(s.name)}: ${fmt(s.todayN, 2)} of ${fmt(quota, 2)} today">
      <span class="td-dial"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="bg" cx="32" cy="32" r="${R}"/><circle class="fg${p > 0 ? "" : " zero"}" cx="32" cy="32" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p)).toFixed(1)}" data-dial="${p.toFixed(4)}" data-rk="goals|${s.card}|dial"/></svg><span class="td-num${dialNum(s.todayN).length > 4 ? " long" : ""}">${dialNum(s.todayN)}</span></span>
      <span class="td-name">${done ? "✓ " : ""}${escapeHtml(s.name)}</span>
      <span class="td-of${!done && p >= 0.75 ? " near" : ""}">${!done && p >= 0.75 ? `${fmt(quota - s.todayN, 2)} to go` : `of ${fmt(quota, 2)}`}</span>
    </button>`;
  };
  const xpNow = xpOn(todayISO());
  return `<div class="card td-card"><div class="lg-head"><strong>Today</strong><span${closed === live.length ? ' class="all"' : ""}>${closed} of ${live.length}${xpNow ? ` · +${fmt(xpNow)} XP` : ""}</span></div><div class="td-rings">${live.map(dial).join("")}</div></div>`;
}

// Each goal's biggest day, as a shelf under the cards
function recordsHTML(snaps, today = todayISO()) {
  const rows = snaps.map(s => ({ s, b: bestDay(s.days, today) })).filter(r => r.b.n > 0);
  if (!rows.length) return "";
  return `<div class="card rc-card"><div class="lg-head"><strong>Best days</strong></div>${rows.map(({ s, b }) =>
    `<div class="rc-row"><span>${escapeHtml(s.name)}</span><strong>${fmt(b.n, 2)}</strong><em${b.date === today ? ' class="now"' : ""}>${b.date === today ? "Today" : longDate(b.date)}</em></div>`).join("")}</div>`;
}

let goalsSeg = "goals";               // which view of the Goals tab is open: "goals", "analytics", "rewards" or "friends"

function renderGoals(auto = false) {
  const host = $("#goals-list");
  if (!host) return;
  $$("#goals-seg [data-gseg]").forEach(b => b.classList.toggle("active", b.dataset.gseg === goalsSeg));
  $("#gseg-goals")?.classList.toggle("hidden", goalsSeg !== "goals");
  $("#gseg-analytics")?.classList.toggle("hidden", goalsSeg !== "analytics");
  $("#gseg-rewards")?.classList.toggle("hidden", goalsSeg !== "rewards");
  $("#gseg-friends")?.classList.toggle("hidden", goalsSeg !== "friends");
  if (goalsSeg === "rewards") { renderRewards(auto); return; }
  if (goalsSeg === "friends") { window.Friends?.render(auto); return; }
  const v = stepView(), snaps = goalSnapshots(), past = pastGoals();
  if (goalsSeg === "analytics") { renderGoalsAnalytics(v, snaps, past, auto); return; }
  const steps = v.longGoal
    ? `<div class="card gl-card" data-goal="steps">${goalCardHTML(v.longGoal, { title: `${fmt(v.longGoal.target)} steps`, unit: "steps", floor: v.goal, todayN: v.todaySteps || 0, card: "steps", surface: "goals", days: snaps.find(x => x.card === "steps")?.days || null })}<div class="gl-foot"><span></span><button class="gl-link dim" data-gl-end="steps">End goal</button></div></div>` : "";
  const cards = steps + activeGoals().map(repGoalHTML).join("");
  paint(host, todayStripHTML(snaps) + (cards ? `<div class="goal-grid">${cards}</div>` : ""), auto);
  paint($("#goals-past"), past.length ? `<div class="d-kicker pg-head">Past goals</div><div class="goal-grid">${past.map(pastGoalHTML).join("")}</div>` : "", auto);
}

// For refreshes nobody asked for: never redraw under a half-typed number.
function renderGoalsIfIdle() {
  const host = $(goalsSeg === "rewards" ? "#rewards-view" : goalsSeg === "friends" ? "#friends-view" : "#goals-list");
  if (!host || !$("#view-goals.active") || host.contains(document.activeElement)) return;
  renderGoals(true);
}

function bindGoals() {
  const list = $("#goals-list");
  if (!list) return;
  const add = (goalId, raw, anchor) => {
    const n = addTally(goalId, raw);
    if (!n) { toast("Enter a number"); return; }
    const from = (anchor || list.querySelector(`[data-gl-add="${goalId}"]`))?.getBoundingClientRect();
    haptic("tick");
    renderGoals();
    floatText(`+${fmt(n, 2)}`, from, repLook(state.goals.find(g => g.id === goalId))[1]);
    checkCheers();
  };
  const onTap = (e) => {
    const replay = e.target.closest("[data-replay]");
    if (replay) { replayMedal(replay.dataset.replay); return; }
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.ring) { haptic("tick"); list.querySelector(`[data-goal="${d.ring}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else if (d.glAdd) add(d.glAdd, list.querySelector(`[data-gl-input="${d.glAdd}"]`)?.value, b);
    else if (d.glQuick) add(d.glQuick, d.n, b);
    else if (d.glDel) { deleteTally(d.glDel); renderGoals(); checkCheers(); }
    else if (d.glOpen) { activeWorkoutId = d.glOpen; resetInactivityTimer(); showView("today"); }
    else if (d.glCountAdd) {
      openPicker(id => {
        const ex = state.exercises.find(x => x.id === id), goal = state.goals.find(g => g.id === d.glCountAdd);
        if (!ex || !goal) return;
        goal.counts = goal.counts || [];
        if (!goal.counts.some(n => goalKey(n) === goalKey(ex.name))) goal.counts.push(ex.name);
        goal.updatedAt = Date.now();
        saveState();
        renderGoals();
      });
    }
    else if (d.glUncount) {
      const goal = state.goals.find(g => g.id === d.glUncount);
      if (goal) { goal.counts = (goal.counts || []).filter(n => n !== d.name); goal.updatedAt = Date.now(); saveState(); renderGoals(); }
    }
    else if (d.glHist) { goalHistoryOpen.has(d.glHist) ? goalHistoryOpen.delete(d.glHist) : goalHistoryOpen.add(d.glHist); renderGoals(); }
    else if (d.glEdit) { goalEditing = goalEditing === d.glEdit ? null : d.glEdit; renderGoals(); }
    else if (d.glEnd) {
      const steps = d.glEnd === "steps", goal = steps ? stepView().longGoal : state.goals.find(g => g.id === d.glEnd);
      if (!goal) return;
      const name = steps ? `the ${fmt(goal.target)}-step goal` : goal.name;
      const total = steps ? goal.total : repGoalView(goal).g?.total || 0;
      if (!confirm(`End ${name} at ${fmt(total, 2)} of ${fmt(goal.target, 2)}?`)) return;
      const id = steps ? endStepGoal() : (endGoal(goal.id), goal.id);
      renderGoals();
      $(`#goals-past [data-past="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    else if (d.glResume) { resumeGoal(d.glResume); renderGoals(); list.querySelector(`[data-goal="${state.goals.some(g => g.id === d.glResume) ? d.glResume : "steps"}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else if (d.glRemove) {
      const goal = state.goals.find(g => g.id === d.glRemove), past = state.pastStepGoals.find(g => g.id === d.glRemove);
      const logged = state.tallies.filter(t => t.goalId === d.glRemove).reduce((a, t) => a + t.n, 0);
      const name = goal ? goal.name : past ? `the ${fmt(past.target)}-step goal` : "";
      const verb = past || goal?.endedOn ? "Delete" : "Remove";
      if (name && confirm(`${verb} ${name}${logged ? ` and its ${fmt(logged, 2)} logged` : ""}?`)) { removeGoal(d.glRemove); renderGoals(); }
    }
  };
  list.addEventListener("click", onTap);
  $("#goals-past")?.addEventListener("click", onTap);
  list.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("[data-gl-input]")) { e.preventDefault(); add(e.target.dataset.glInput, e.target.value); }
  });
  list.addEventListener("change", (e) => {
    const f = e.target.closest("[data-gl-field]");
    const goal = f && state.goals.find(g => g.id === f.dataset.id);
    if (!goal) return;
    const key = f.dataset.glField;
    if (key === "name") goal.name = f.value.trim() || goal.name;
    else if (key === "target") { const n = parseTarget(f.value); if (n > 0) goal.target = n; }
    else if (key === "start" && f.value) goal.start = f.value;
    else if (key === "end" && f.value) goal.end = f.value;
    if (goal.end < goal.start) goal.end = `${goal.start.slice(0, 4)}-12-31`;
    goal.updatedAt = Date.now();
    saveState();
    renderGoals();
  });
  $("#goal-card")?.addEventListener("click", (e) => {
    const replay = e.target.closest("[data-replay]");
    if (replay) replayMedal(replay.dataset.replay);
  });
  $("#btn-goal-add").onclick = () => {
    const today = todayISO();
    const goal = { id: uid(), name: "New goal", target: 100, counts: [], start: today, end: `${today.slice(0, 4)}-12-31`, updatedAt: Date.now() };
    state.goals.push(goal);
    goalEditing = goal.id;
    saveState();
    renderGoals();
    const input = list.querySelector(`[data-gl-field="name"][data-id="${goal.id}"]`);
    input?.focus(); input?.select();
  };
}

/* ───────── Rewards ─────────
   The third view of the Goals tab: the XP balance, the rewards he typed in himself (nothing is pre-filled),
   what each ring pays, and the ledger behind the balance. */
let rewardDraft = null;               // a reward being typed in, not yet added: { name, cost }
let rewardEditing = null;             // id of the reward whose editor is open
let xpHistoryOpen = false, xpHistoryLimit = 40;
const rewardsSorted = () => [...state.rewards].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));

function redeemReward(id) {
  const r = state.rewards.find(x => x.id === id);
  if (!r || xpBalance() < r.cost) return null;
  const now = Date.now();
  const entry = { id: uid(), rewardId: r.id, name: r.name, cost: r.cost, date: todayISO(), at: now, updatedAt: now };
  state.xpSpent.push(entry);
  saveState();
  return entry;
}

function removeXpEntry(id) {
  state.xpEarned = state.xpEarned.filter(e => e.id !== id);
  state.xpSpent = state.xpSpent.filter(e => e.id !== id);
  state.deletedXp[id] = Date.now();
  saveState();
}

function removeReward(id) {
  state.rewards = state.rewards.filter(r => r.id !== id);
  state.deletedXp[id] = Date.now();
  saveState();
}

function rewardsHTML() {
  const today = todayISO(), bal = xpBalance();
  const earned = xpSum(state.xpEarned, "xp"), spent = xpSum(state.xpSpent, "cost");
  const balanceCard = `
    <div class="card d-card xp-card">
      <div class="d-head"><span class="d-kicker">XP</span></div>
      <strong class="xp-big" data-roll="${bal}" data-rk="goals|xp|balance">${fmt(bal)}</strong>
      <div class="d-tiles three">
        ${dTile("Today", `+${fmt(xpOn(today))}`)}
        ${dTile("This week", `+${fmt(xpOn(DashMath.weekStart(today), today))}`)}
        ${dTile("Earned", fmt(earned), { sub: `${fmt(spent)} spent` })}
      </div>
    </div>`;
  const fields = (attr, id, name, cost) => `
        <label class="col"><span class="label">Reward</span><input type="text" ${attr}="name" ${id} value="${escapeHtml(name)}" autocomplete="off"></label>
        <label class="col"><span class="label">Costs (XP)</span><input type="text" inputmode="numeric" ${attr}="cost" ${id} value="${escapeHtml(cost)}" autocomplete="off"></label>`;
  const rows = rewardsSorted().map(r => {
    if (rewardEditing === r.id) return `
      <div class="rw-row" data-reward="${r.id}"><div class="rw-edit">${fields("data-rw-field", `data-id="${r.id}"`, r.name, String(r.cost))}
        <div class="rw-btns"><button class="btn btn-ghost danger" data-rw-remove="${r.id}">Delete</button><button class="btn btn-primary" data-rw-edit="${r.id}">Done</button></div>
      </div></div>`;
    const can = bal >= r.cost;
    return `
      <div class="rw-row" data-reward="${r.id}">
        <div class="rw-top"><strong>${escapeHtml(r.name)}</strong><span>${fmt(r.cost)} XP</span></div>
        <div class="rw-act">
          ${can ? `<button class="btn btn-primary" data-rw-redeem="${r.id}">Redeem</button>`
                : `<div class="rw-prog"><div class="wk-bar"><i style="width:${Math.max(0, Math.min(100, bal / r.cost * 100)).toFixed(1)}%"></i></div><span>${fmt(r.cost - bal)} to go</span></div>`}
          <button class="gl-link dim" data-rw-edit="${r.id}">Edit</button>
        </div>
      </div>`;
  }).join("");
  const form = rewardDraft ? `
      <div class="rw-row"><div class="rw-edit">${fields("data-rw-new", "", rewardDraft.name, rewardDraft.cost)}
        <div class="rw-btns"><button class="btn btn-ghost" data-rw-cancel="1">Cancel</button><button class="btn btn-primary" data-rw-save="1">Add</button></div>
      </div></div>`
    : `<button class="btn btn-secondary rw-add" data-rw-add="1">Add reward</button>`;
  const rewardsCard = `<div class="card rw-card"><div class="lg-head"><strong>Rewards</strong></div>${rows}${form}</div>`;

  // What each ring pays: steps, every running goal, and the bonus for a day with every ring closed
  const rings = (state.settings.stepLongGoal ? [["steps", "Steps"]] : []).concat(activeGoals().map(g => [g.id, g.name]));
  if (rings.length >= 2) rings.push(["day", "All rings closed"]);
  const earnRow = ([key, name]) => `<label class="xp-earn"><span>${escapeHtml(name)}</span><input type="text" inputmode="numeric" data-rw-xp="${key}" value="${xpValue(key)}" aria-label="XP for ${escapeHtml(name)}"><em>XP</em></label>`;
  const earnCard = rings.length ? `<div class="card rw-card"><div class="lg-head"><strong>Earning</strong><span>each day</span></div>${rings.map(earnRow).join("")}</div>` : "";

  const entries = [
    ...state.xpEarned.map(e => ({ id: e.id, date: e.date, name: e.name, n: e.xp, spend: false, t: e.updatedAt || 0 })),
    ...state.xpSpent.map(e => ({ id: e.id, date: e.date, name: e.name, n: e.cost, spend: true, t: e.at || 0 })),
  ].sort((a, b) => b.date.localeCompare(a.date) || b.t - a.t);
  const shown = entries.slice(0, xpHistoryLimit);
  const historyCard = entries.length ? `
    <div class="card rw-card">
      <button class="rw-head" data-rw-history="1"><strong>History</strong><span>${xpHistoryOpen ? "▾" : "▸"}</span></button>
      ${xpHistoryOpen ? `<div class="gl-hist rw-hist">${shown.map(h => `<div class="gl-row"><span>${prettyDate(h.date)} · ${escapeHtml(h.name)}</span><strong class="${h.spend ? "" : "good"}">${h.spend ? "−" : "+"}${fmt(h.n)}</strong><button class="gl-x" data-xp-del="${h.id}" aria-label="Remove entry">×</button></div>`).join("")}</div>
        ${entries.length > shown.length ? `<button class="gl-link rw-more" data-rw-more="1">Show more</button>` : ""}` : ""}
    </div>` : "";
  return `<div class="rw-stack">${balanceCard}${rewardsCard}${earnCard}${historyCard}</div>`;
}

function renderRewards(auto = false) {
  paint($("#rewards-view"), rewardsHTML(), auto);
}

function bindRewards() {
  const host = $("#rewards-view");
  if (!host) return;
  const again = () => renderRewards();
  const addReward = () => {
    const name = (rewardDraft?.name || "").trim(), cost = Math.round(parseTarget(rewardDraft?.cost || ""));
    if (!name) { toast("Name the reward"); return; }
    if (!(cost > 0)) { toast("Enter its cost in XP"); return; }
    state.rewards.push({ id: uid(), name, cost, updatedAt: Date.now() });
    rewardDraft = null;
    saveState();
    again();
  };
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.rwAdd) { rewardDraft = { name: "", cost: "" }; rewardEditing = null; again(); host.querySelector('[data-rw-new="name"]')?.focus(); }
    else if (d.rwCancel) { rewardDraft = null; again(); }
    else if (d.rwSave) addReward();
    else if (d.rwEdit) { rewardEditing = rewardEditing === d.rwEdit ? null : d.rwEdit; rewardDraft = null; again(); }
    else if (d.rwRemove) {
      const r = state.rewards.find(x => x.id === d.rwRemove);
      if (r && confirm(`Delete ${r.name}?`)) { removeReward(r.id); rewardEditing = null; again(); }
    }
    else if (d.rwRedeem) {
      const r = state.rewards.find(x => x.id === d.rwRedeem);
      if (!r || !confirm(`Redeem ${r.name} for ${fmt(r.cost)} XP?`)) return;
      const spent = redeemReward(r.id);
      if (!spent) { toast("Not enough XP"); again(); return; }
      cheer([{ weight: 4, s: null, emoji: "🎁", title: spent.name, sub: `−${fmt(spent.cost)} XP · ${fmt(xpBalance())} left`, short: spent.name }]);
      again();
    }
    else if (d.rwHistory) { xpHistoryOpen = !xpHistoryOpen; again(); }
    else if (d.rwMore) { xpHistoryLimit += 40; again(); }
    else if (d.xpDel) {
      const spent = state.xpSpent.find(x => x.id === d.xpDel), earned = state.xpEarned.find(x => x.id === d.xpDel);
      const ask = spent ? `Undo ${spent.name} and get ${fmt(spent.cost)} XP back?`
        : earned ? `Remove ${fmt(earned.xp)} XP for ${earned.name} on ${prettyDate(earned.date)}?` : "";
      if (ask && confirm(ask)) { removeXpEntry(d.xpDel); again(); }
    }
  });
  host.addEventListener("input", (e) => {
    const f = e.target.closest("[data-rw-new]");
    if (f && rewardDraft) rewardDraft[f.dataset.rwNew] = f.value;
  });
  host.addEventListener("keydown", (e) => {
    const f = e.target.closest("[data-rw-new]");
    if (e.key !== "Enter" || !f) return;
    e.preventDefault();
    if (f.dataset.rwNew === "name") host.querySelector('[data-rw-new="cost"]')?.focus(); else addReward();
  });
  // Edits are saved as they are typed in; the view is not redrawn, so the next field keeps the cursor
  host.addEventListener("change", (e) => {
    const f = e.target.closest("[data-rw-field]");
    if (f) {
      const r = state.rewards.find(x => x.id === f.dataset.id);
      if (!r) return;
      if (f.dataset.rwField === "name") { const name = f.value.trim(); if (name) r.name = name; f.value = r.name; }
      else { const cost = Math.round(parseTarget(f.value)); if (cost > 0) r.cost = cost; f.value = r.cost; }
      r.updatedAt = Date.now();
      saveState();
      return;
    }
    const x = e.target.closest("[data-rw-xp]");
    if (x) {
      const key = x.dataset.rwXp;
      if (/\d/.test(x.value)) (state.settings.xpValues ||= {})[key] = Math.max(0, Math.min(100000, Math.round(parseTarget(x.value))));
      x.value = xpValue(key);
      saveState();
    }
  });
}

/* ───────── Steps dashboard ─────────
   A big number with a ring, six plain figures, a bar for every day, a grid of weeks, and the
   records with their dates. dash.js does the arithmetic and this draws it. Nothing is shown for
   time before counting began, and a day with no count is left empty rather than drawn as zero. */
const bigNum = (n) => n >= 1e6 ? `${Math.round(n / 1e4) / 100}M` : fmt(n);

// Everything the dashboard draws, worked out once per render.
function stepsModel(v) {
  const today = v.today, goal = v.goal || 10000;
  const info = streakInfo(today), oldest = [...info.days].reverse();
  const counts = new Map();
  for (const d of info.days) if (d.steps > 0) counts.set(d.date, d.steps);
  if (v.todaySteps > 0) counts.set(today, v.todaySteps);           // the phone's count for today is the freshest
  const { list } = DashMath.series(counts, today);
  const run = DashMath.runs(oldest.map(d => d.counts));
  let longest = run.len ? { len: run.len, from: oldest[run.start].date, to: oldest[run.end].date } : { len: 0 };
  if (v.streak > longest.len) {                                    // the phone's streak can run ahead of the stored days
    const to = v.todayCounts ? today : addDaysISO(today, -1);
    longest = { len: v.streak, from: addDaysISO(to, 1 - v.streak), to };
  }
  return {
    today, goal, list, st: DashMath.stats(list, goal, today), roll: DashMath.rolling(list),
    days: new Map(info.days.map(d => [d.date, d])), longest,
    workoutDays: new Set(state.workouts.filter(w => w.id !== activeWorkoutId && countsTowardWeeklyGoal(w)).map(w => w.date)),
  };
}

const dTile = (label, value, { sub = "", roll = null, key = "", hot = false } = {}) =>
  `<div class="d-tile${hot ? " hot" : ""}"><span>${label}</span><strong${roll != null ? ` data-roll="${roll}" data-rk="goals|an|${key}"` : ""}>${value}</strong>${sub ? `<em>${sub}</em>` : ""}</div>`;

// The Steps tab: today against the daily goal, the streak, and the week so far.
function stepsHeroHTML(v) {
  const goal = v.goal || 10000, n = v.todaySteps || 0, met = n >= goal, p = Math.min(1, n / Math.max(1, goal));
  const R = 52, C = 2 * Math.PI * R;
  const ring = `<div class="d-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="d-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--g1)"/><stop offset="1" stop-color="var(--g2)"/></linearGradient></defs><circle class="trk" cx="60" cy="60" r="${R}"/><circle class="arc${met ? " met" : ""}${p > 0 ? "" : " zero"}" cx="60" cy="60" r="${R}" stroke="url(#d-grad)" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - p)).toFixed(1)}" data-dial="${p.toFixed(4)}" data-rk="steps|hero|ring"/></svg><div class="d-ring-num"><strong${n >= 100000 ? ' class="long"' : ""} data-roll="${n}" data-rk="steps|hero|n">${fmt(n)}</strong><span>of ${fmt(goal)}</span></div></div>`;
  const left = met
    ? `<span class="d-kicker good">Goal met</span><strong class="d-big good">${n > goal ? `+${fmt(n - goal)}` : "Done"}</strong>`
    : `<span class="d-kicker">To go</span><strong class="d-big">${fmt(goal - n)}</strong>`;
  const streak = `<div class="d-streak"><strong data-roll="${v.streak}" data-rk="steps|hero|streak">${fmt(v.streak)}</strong><span>day streak</span>${v.todayCounts ? "<em>today ✓</em>" : v.streak > 0 ? "<em>today pending</em>" : ""}</div>`;
  const meter = (label, have, need, hit, text) =>
    `<div class="wk-goal${hit ? " hit" : ""}"><span>${label}</span><div class="wk-bar"><i style="width:${Math.min(100, have / Math.max(1, need) * 100).toFixed(0)}%"></i></div><strong>${text}</strong></div>`;
  const wHit = v.workouts >= v.workoutGoal, sHit = v.weekTotal >= v.weekTarget;
  return `
    <div class="d-top"><span class="d-kicker">Today</span><span class="d-date">${prettyDate(v.today)}</span></div>
    <div class="d-hero-main">${ring}<div class="d-side">${left}${streak}</div></div>
    <div class="d-week">
      <div class="d-kicker">This week</div>
      ${meter("Steps", v.weekTotal, v.weekTarget, sHit, `${fmt(v.weekTotal)} / ${fmt(v.weekTarget)}${sHit ? " ✓" : ""}`)}
      ${meter("Workouts", v.workouts, v.workoutGoal, wHit, `${v.workouts} / ${v.workoutGoal}${wHit ? " ✓" : ""}`)}
    </div>`;
}

// The six figures that open the Analytics view.
function stepsTilesHTML(v, M) {
  const { st } = M;
  const tiles = [
    dTile("This week", fmt(st.week), { roll: st.week, key: "week" }),
    dTile("This month", fmt(st.month), { roll: st.month, key: "month" }),
    dTile("Daily average", st.count ? fmt(Math.round(st.avg)) : "—", st.count ? { roll: Math.round(st.avg), key: "avg" } : {}),
    dTile("Day streak", fmt(v.streak), { hot: v.streak > 0, sub: v.todayCounts ? "today ✓" : v.streak > 0 ? "today pending" : "", roll: v.streak, key: "streak" }),
    dTile("Total steps", st.count ? bigNum(st.total) : "—", { sub: st.count ? `since ${longDate(st.first)}` : "", roll: st.count && st.total < 1e6 ? st.total : null, key: "total" }),
    dTile("Days at goal", st.count ? fmt(st.hit) : "—", { sub: st.count ? `of ${fmt(st.count)} days` : "", roll: st.count ? st.hit : null, key: "hit" }),
  ].join("");
  return `<div class="d-head"><span class="d-kicker">Steps</span><span class="d-read">${st.count ? `since ${longDate(st.first)}` : ""}</span></div><div class="d-tiles">${tiles}</div>`;
}

// A bar for each of the last 90 days, drawn at the card's own width so its text stays crisp.
// Press and drag across it to read a day; letting go opens that day underneath.
function stepsChartHTML(v, M, width) {
  const win = M.list.slice(-90), avg7 = M.roll.slice(-win.length), goal = M.goal;
  const W = Math.max(260, Math.round(width) || 330), H = 186, L = 34, RT = 6, T = 12, B = 20;
  const slots = Math.max(win.length, 30), pw = W - L - RT, ph = H - T - B, sw = pw / slots;
  const bw = Math.max(1.6, Math.min(sw * 0.72, 12));
  const yMax = DashMath.niceMax(Math.max(goal * 1.04, ...win.map(x => x.n)));
  const y = (val) => T + ph * (1 - val / yMax), base = (T + ph).toFixed(1);
  const f = (x) => x.toFixed(1);
  const picked = stepPick.src === "chart" ? stepPick.date : "";
  const goalTick = `<text class="gt" x="${L - 6}" y="${f(y(goal) + 3.5)}" text-anchor="end">${DashMath.abbr(goal)}</text>`;
  const grid = DashMath.ticks(yMax).filter(t => Math.abs(y(t) - y(goal)) > 10).map(t =>
    `<line class="g" x1="${L}" x2="${W - RT}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="t" x="${L - 6}" y="${f(y(t) + 3.5)}" text-anchor="end">${DashMath.abbr(t)}</text>`).join("");
  const bars = win.map((d, i) => {
    if (!(d.n > 0)) return "";
    const x = L + i * sw + (sw - bw) / 2, top = y(d.n), r = Math.min(2.6, bw / 2), h = Math.max(2, T + ph - top);
    const t = T + ph - h;
    return `<path class="b${d.n >= goal ? " up" : ""}${d.date === M.today ? " now" : ""}${d.date === picked ? " sel" : ""}" data-d="${d.date}" style="--i:${i}" d="M${f(x)} ${base}V${f(t + r)}Q${f(x)} ${f(t)} ${f(x + r)} ${f(t)}H${f(x + bw - r)}Q${f(x + bw)} ${f(t)} ${f(x + bw)} ${f(t + r)}V${base}Z"/>`;
  }).join("");
  const slotsHit = win.map((d, i) => `<rect class="s" data-d="${d.date}" data-n="${d.n}" x="${f(L + i * sw)}" y="${T}" width="${f(sw)}" height="${f(ph)}"/>`).join("");
  let line = "", pen = false;
  avg7.forEach((a, i) => {
    if (a == null) { pen = false; return; }
    line += `${pen ? "L" : "M"}${f(L + i * sw + sw / 2)} ${f(y(a))}`;
    pen = true;
  });
  const lx = (i) => L + i * sw + sw / 2, n = win.length, span = (n - 1) * sw;     // labels only where two of them fit
  const labels = [
    ...(span >= 110 ? [[0, shortDay(win[0].date), "start"]] : []),
    ...(span >= 200 ? [[Math.floor((n - 1) / 2), shortDay(win[Math.floor((n - 1) / 2)].date), "middle"]] : []),
    [n - 1, "Today", "end"],
  ].map(([i, text, anchor]) => `<text class="t" x="${f(anchor === "start" ? L + i * sw : anchor === "end" ? Math.min(W - RT, lx(i) + 8) : lx(i))}" y="${H - 5}" text-anchor="${anchor}">${text}</text>`).join("");
  const days = n === 1 ? "day" : "days", pickedDay = picked ? win.find(d => d.date === picked) : null;
  const read = pickedDay ? `${prettyDate(picked)} · ${pickedDay.n > 0 ? fmt(pickedDay.n) : "no data"}` : `Last ${n} ${days}`;
  return `
    <div class="d-head"><span class="d-kicker">Daily steps</span><span class="d-read" data-def="Last ${n} ${days}">${read}</span></div>
    <svg class="dc" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-grow data-rk="goals|an|bars" role="img" aria-label="Daily steps for the last ${n} ${days}, goal ${fmt(goal)}">
      ${grid}<line class="g base" x1="${L}" x2="${W - RT}" y1="${base}" y2="${base}"/>
      ${bars}
      <line class="goal" x1="${L}" x2="${W - RT}" y1="${f(y(goal))}" y2="${f(y(goal))}"/>
      ${goalTick}
      ${n >= 7 && line ? `<path class="avg" d="${line}"/>` : ""}
      ${labels}${slotsHit}
    </svg>
    <div class="d-key"><span><i class="k up"></i>Goal met</span><span><i class="k"></i>Under</span><span><i class="k dash"></i>Goal ${fmt(goal)}</span><span><i class="k line"></i>7-day average</span></div>
    ${picked ? stepDayDetail(v, M, picked) : ""}`;
}

const shortDay = (iso) => new Date(iso + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });

// One square per day in weekly columns, Monday to Sunday, shaded against the daily goal; beside
// it, the average for each weekday.
function stepsActivityHTML(v, M) {
  const { weeks } = DashMath.grid(M.list, M.today, 26);
  if (!weeks.length) return "";
  const W = weeks.length, picked = stepPick.src === "grid" ? stepPick.date : "";
  const month = (w) => new Date(DashMath.add(w.start, 3) + "T00:00:00");     // a week belongs to the month of its Thursday
  const names = [];
  weeks.forEach((w, i) => {
    if (i > 0 && month(w).getMonth() === month(weeks[i - 1]).getMonth()) return;
    if (i === 0 && weeks[1] && month(weeks[1]).getMonth() !== month(w).getMonth()) return;
    names.push(`<span class="d-ml" style="grid-column:${i + 2} / span ${Math.min(4, W - i)}">${month(w).toLocaleDateString(undefined, { month: "short" })}</span>`);
  });
  const letters = ["M", "", "W", "", "F", "", ""];
  let cells = "";
  for (let r = 0; r < 7; r++) {
    cells += `<span class="d-wd">${letters[r]}</span>`;
    for (const w of weeks) {
      const d = w.days[r];
      const lift = M.workoutDays.has(d.date) ? " w" : "";
      if (d.future) cells += `<span class="d-cell future"></span>`;
      else if (d.before || !(d.n > 0)) cells += `<span class="d-cell l0${lift}"></span>`;
      else cells += `<button type="button" class="d-cell l${DashMath.level(d.n, M.goal)}${lift}${d.date === M.today ? " today" : ""}${d.date === picked ? " sel" : ""}" data-d="${d.date}" aria-label="${prettyDate(d.date)}: ${fmt(d.n)} steps${lift ? ", workout" : ""}"></button>`;
    }
  }
  const avgs = M.st.weekdayAvg, top = Math.max(1, ...avgs.map(x => x || 0));
  const dow = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name, i) => avgs[i] == null
    ? `<div class="d-dow-row"><span>${name}</span><div class="d-bar"></div><strong>—</strong></div>`
    : `<div class="d-dow-row"><span>${name}</span><div class="d-bar"><i class="${avgs[i] >= M.goal ? "up" : ""}" style="width:${Math.max(3, avgs[i] / top * 100).toFixed(1)}%"></i></div><strong>${fmt(Math.round(avgs[i]))}</strong></div>`).join("");
  return `
    <div class="d-head"><span class="d-kicker">Activity</span><span class="d-read">${W} week${W === 1 ? "" : "s"}</span></div>
    <div class="d-act">
      <div class="d-ag-wrap">
        <div class="d-ml-row" style="--w:${W}">${names.join("")}</div>
        <div class="d-ag" style="--w:${W}">${cells}</div>
        <div class="d-less"><span>Less</span><i class="d-cell l1"></i><i class="d-cell l2"></i><i class="d-cell l3"></i><i class="d-cell l4"></i><i class="d-cell l5"></i><span>More</span><i class="d-cell l3 w d-lw"></i><span>Workout</span></div>
      </div>
      <div class="d-dow"><span class="d-kicker">Average by weekday</span>${dow}</div>
    </div>
    ${picked ? stepDayDetail(v, M, picked) : ""}`;
}

// The best of each, with the date it happened.
function stepsRecordsHTML(v, M) {
  const { st, longest, today } = M;
  const row = (label, value, date) => `<div class="d-rec"><span>${label}</span><strong>${value}</strong><em>${date}</em></div>`;
  const rows = [
    st.best.n ? row("Best day", fmt(st.best.n), st.best.date === today ? "Today" : longDate(st.best.date)) : "",
    st.bestWeek.n ? row("Best week", fmt(st.bestWeek.n), `${longDate(st.bestWeek.start)} – ${longDate(st.bestWeek.end)}`) : "",
    longest.len ? row("Longest streak", `${fmt(longest.len)} day${longest.len === 1 ? "" : "s"}`, `${longDate(longest.from)} – ${longest.to === today ? "today" : longDate(longest.to)}`) : "",
    st.count ? row("Days at goal", `${fmt(st.hit)} of ${fmt(st.count)}`, `since ${longDate(st.first)}`) : "",
    st.count ? row("Steps counted", fmt(st.total), `since ${longDate(st.first)}`) : "",
  ].join("");
  return `<div class="d-head"><span class="d-kicker">Records</span></div>${rows}`;
}

function renderSteps(auto = true) {
  const host = $("#steps-card"); if (!host) return;
  const gI = $("#setting-step-goal"); if (gI && !gI.value) gI.value = state.settings.stepGoal;
  const wG = $("#setting-workout-goal"); if (wG && !wG.value) wG.value = state.settings.workoutGoalPerWeek;
  const rT = $("#setting-step-reminder"); if (rT) rT.checked = !!state.settings.stepReminder;
  const rH = $("#setting-step-reminder-hour"); if (rH && !rH.value) rH.value = state.settings.stepReminderHour;
  const calA = $("#setting-cal-apple"), calB = $("#setting-cal-actual");
  if (calA && !calA.value && state.settings.stepCalApple) calA.value = state.settings.stepCalApple;
  if (calB && !calB.value && state.settings.stepCalActual) calB.value = state.settings.stepCalActual;
  syncLongGoalFields();
  // Until the phone has answered, show what the app last knew, dimmed.
  const waiting = !!stepBridge() && !nativeSteps;
  $("#view-steps")?.classList.toggle("provisional", waiting);
  $("#view-goals")?.classList.toggle("provisional", waiting);

  const v = stepView();
  renderLongGoal(v.longGoal, v.goal, v);
  paint(host, stepsHeroHTML(v), auto);
}

// The Analytics view of the Goals tab: figures, the daily bars, the grid of weeks, records.
function renderGoalsAnalytics(v, snaps, past, auto) {
  const M = stepsModel(v), has = M.list.length > 0;
  if (stepPick.date && !M.days.has(stepPick.date)) stepPick = { date: "", src: "" };
  for (const k of ["tiles", "chart", "activity", "records"]) $(`#an-${k}-wrap`)?.classList.toggle("hidden", !has);
  const width = $("#an-chart")?.clientWidth || 0;               // measured while its card is showing
  paint($("#an-tiles"), has ? stepsTilesHTML(v, M) : "", auto);
  if (!stepScrub) paint($("#an-chart"), has ? stepsChartHTML(v, M, width) : "", auto);
  paint($("#an-activity"), has ? stepsActivityHTML(v, M) : "", auto);
  paint($("#an-records"), has ? stepsRecordsHTML(v, M) : "", auto);
  const best = recordsHTML(snaps.concat(past.filter(p => p.kind === "reps")));     // an ended goal's best day still stands
  paint($("#an-best"), best, auto);
  $("#an-empty")?.classList.toggle("hidden", has);
}

function stepDayDetail(v, M, date) {
  const isToday = date === v.today, d = M.days.get(date);
  const steps = isToday ? (v.todaySteps || 0) : (d?.steps || 0);
  const hit = isToday ? !!v.goalMet : !!d?.hit, rescued = !!d?.rescued;
  const status = hit ? "Goal met" : rescued ? "Kept by week" : isToday ? "In progress" : steps > 0 ? "Missed" : "No data";
  const tone = hit || rescued ? "good" : isToday || !steps ? "" : "bad";
  const sessions = state.workouts
    .filter(w => w.date === date && w.id !== activeWorkoutId && w.entries?.some(e => e.sets?.some(setHasData)))
    .sort((x, y) => (x.startTime || "").localeCompare(y.startTime || ""));
  const workouts = sessions.map(w => {
    const time = w.startTime && w.endTime ? `${w.startTime}–${w.endTime}` : (w.startTime || "");
    const rows = w.entries.filter(e => e.sets?.some(setHasData)).map(e => {
      const ex = state.exercises.find(x => x.id === e.exerciseId);
      return `<div class="sd-row"><span>${escapeHtml(ex?.name || "Exercise")}</span><span class="muted">${escapeHtml(setsSummary(exerciseType(ex), e.sets, w.date))}</span></div>`;
    }).join("");
    return `<button type="button" class="sd-workout" data-workout="${w.id}">
      <div class="sd-wtitle"><strong>${escapeHtml(w.day || "Workout")}</strong><span class="muted small">${escapeHtml(time)}</span></div>
      ${rows}
    </button>`;
  }).join("");
  return `<div class="step-day">
    <div class="sd-head"><strong>${prettyDate(date)}</strong><span class="sd-status ${tone}">${status}</span><button type="button" class="sd-x" data-pick-close aria-label="Close">×</button></div>
    <div class="sd-steps"><strong>${fmt(steps)}</strong> <span class="muted small">steps</span></div>
    ${workouts || `<div class="muted small">No workouts</div>`}
  </div>`;
}

// Opening a day from the chart or the grid, scrubbing across the chart, and keeping it fitted to its card.
function bindAnalytics() {
  const view = $("#view-goals"), chart = $("#an-chart");
  if (!view || !chart) return;
  const open = (date, src) => {
    stepPick = stepPick.date === date && stepPick.src === src ? { date: "", src: "" } : { date, src };
    renderGoals(false);
  };
  view.addEventListener("click", (e) => {
    const seg = e.target.closest("[data-gseg]");
    if (seg) { goalsSeg = seg.dataset.gseg; forgetFx("goals"); renderGoals(); if (goalsSeg === "friends") window.Friends?.open(); window.scrollTo(0, 0); return; }
    const cell = e.target.closest(".d-cell[data-d]");
    if (cell) { haptic("tick"); open(cell.dataset.d, "grid"); return; }
    if (e.target.closest("[data-pick-close]")) { stepPick = { date: "", src: "" }; renderGoals(false); return; }
    const w = e.target.closest("[data-workout]");
    if (w) { activeWorkoutId = w.dataset.workout; resetInactivityTimer(); showView("today"); }
  });
  const slotAt = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".dc .s") || null;
  const show = (slot) => {
    const svg = chart.querySelector("svg.dc"), read = chart.querySelector(".d-read");
    if (!svg || !read) return;
    svg.querySelectorAll(".b.sel").forEach(b => b.classList.remove("sel"));
    if (!slot) { read.textContent = read.dataset.def; return; }
    svg.querySelector(`.b[data-d="${slot.dataset.d}"]`)?.classList.add("sel");
    read.textContent = `${prettyDate(slot.dataset.d)} · ${+slot.dataset.n > 0 ? fmt(+slot.dataset.n) : "no data"}`;
  };
  chart.addEventListener("pointerdown", (e) => {
    const slot = slotAt(e);
    if (!slot) return;
    stepScrub = slot.dataset.d;
    try { chart.setPointerCapture(e.pointerId); } catch {}
    show(slot);
  });
  chart.addEventListener("pointermove", (e) => {
    if (!stepScrub) return;
    const slot = slotAt(e);
    if (slot) { stepScrub = slot.dataset.d; show(slot); }
  });
  chart.addEventListener("pointerup", () => {
    if (!stepScrub) return;
    const date = stepScrub;
    stepScrub = "";
    haptic("tick");
    open(date, "chart");
  });
  chart.addEventListener("pointercancel", () => { if (stepScrub) { stepScrub = ""; show(null); } });
  if (window.ResizeObserver) {
    let last = 0;
    new ResizeObserver(() => {
      const w = chart.clientWidth;
      if (!w || Math.abs(w - last) < 6) return;
      last = w;
      requestAnimationFrame(() => { if ($("#view-goals.active") && goalsSeg === "analytics") renderGoals(); });   // after this frame's layout, never inside it
    }).observe(chart);
  }
}

let chartBodyweight;
function renderBodyweightCard() {
  const cur = $("#bw-current"); if (!cur) return;
  const latest = latestBodyweight();
  cur.innerHTML = latest
    ? `<div class="bw-big">${fmt(latest.lbs, 2)} <span class="tile-unit">${state.settings.units}</span></div><div class="muted small">${latest.date ? `${prettyDate(latest.date)} · ${latest.source === "health" ? "Apple Health" : "logged"}` : ""}</div>`
    : `<div class="muted small">No readings yet.</div>`;
  const idx = bodyweightIndex();
  const list = $("#bw-list");
  if (list) list.innerHTML = idx.slice(-6).reverse().map(e => `<div class="bw-row"><span>${prettyDate(e.date)} <em class="muted">${e.source === "health" ? "Health" : "logged"}</em></span><strong>${fmt(e.lbs, 2)}</strong></div>`).join("") || "";
  const cv = $("#chart-bodyweight");
  if (cv) {
    if (chartBodyweight) { chartBodyweight.destroy(); chartBodyweight = null; }
    const since = isoDateLocal(new Date(Date.now() - 120 * 86400000));
    const pts = idx.filter(e => e.date >= since);
    cv.parentElement.classList.toggle("hidden", pts.length < 2);
    if (pts.length >= 2) {
      const c = chartBase();
      chartBodyweight = new Chart(cv, { type: "line",
        data: { labels: pts.map(e => e.date.slice(5)), datasets: [{ data: pts.map(e => e.lbs), borderColor: c.accent, backgroundColor: c.accent + "22", pointBackgroundColor: c.bg, pointBorderColor: c.accent, pointBorderWidth: 2, pointRadius: 3, borderWidth: 2, tension: 0.3, fill: true }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { displayColors: false, backgroundColor: c.elev, titleColor: c.text, bodyColor: c.text } },
          scales: { x: { ticks: { color: c.dim, font: { size: 10 }, maxTicksLimit: 6, maxRotation: 0 }, grid: { display: false }, border: { display: false } }, y: { ticks: { color: c.dim, font: { size: 10 }, maxTicksLimit: 4 }, grid: { color: c.grid }, border: { display: false } } } } });
    }
  }
}
function isoDateLocal(d) { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); }

function updateProfileDisplay(p) {
  const bmi = calcBMI(p);
  const bmr = calcBMR(p);
  const tdee = calcTDEE(p);
  $("#p-bmi").textContent = bmi ? bmi.toFixed(1) : "—";
  $("#p-bmi-cat").textContent = bmiCategory(bmi);
  $("#p-bmr").textContent = bmr ? fmt(bmr) : "—";
  $("#p-tdee").textContent = tdee ? fmt(tdee) : "—";
}

function updateBalance(date, n) {
  const intake = effectiveNutrition(n).kcal;
  const tdee = calcTDEE(state.profile);
  // If we have today's active-energy from Health, use BMR + active. Else fall back to TDEE.
  let outputKcal = tdee;
  let outputLabel = "TDEE estimate";
  const h = healthFor(date);
  if (h && h.activeEnergyToday != null && calcBMR(state.profile)) {
    const bmr = calcBMR(state.profile);
    outputKcal = bmr + parseNum(h.activeEnergyToday);
    outputLabel = `BMR + ${fmt(h.activeEnergyToday)} active`;
  }
  $("#bal-intake").textContent = fmt(intake);
  $("#bal-output").textContent = outputKcal ? fmt(outputKcal) : "—";
  $("#bal-output-sub").textContent = outputKcal ? outputLabel : "Set height, weight, age";

  const net = intake - outputKcal;
  const netEl = $("#bal-net");
  if (!intake) {
    netEl.textContent = isNativeApp() ? "Sync nutrition or type macros to see balance" : "Log macros to see balance";
    netEl.className = "bal-net muted";
  } else if (!outputKcal) {
    netEl.textContent = `${fmt(intake)} kcal eaten`;
    netEl.className = "bal-net";
  } else if (Math.abs(net) < 50) {
    netEl.textContent = `${fmt(net)} kcal · maintenance`;
    netEl.className = "bal-net";
  } else if (net < 0) {
    netEl.textContent = `${fmt(net)} kcal · deficit`;
    netEl.className = "bal-net deficit";
  } else {
    netEl.textContent = `+${fmt(net)} kcal · surplus`;
    netEl.className = "bal-net surplus";
  }
}

// Health metrics for a given date: daily history first; for today, fall back to
// the latest snapshot (which the native sync / Shortcut keeps current).
// Day boundaries belong to the time zone a day was lived in, so steps taken just
// before midnight stay with that day after the phone changes zones.
function currentTZ() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; }
}
function tzOffsetMinutes(tz, date) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date).map(p => [p.type, p.value]));
  const asUTC = Date.UTC(+parts.year, +parts.month - 1, +parts.day, (+parts.hour) % 24, +parts.minute, +parts.second);
  return Math.round((asUTC - date.getTime()) / 60000);
}
function tzStartOfDay(iso, tz) {
  const [y, m, d] = iso.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d);
  let t = wall - tzOffsetMinutes(tz, new Date(wall)) * 60000;
  t = wall - tzOffsetMinutes(tz, new Date(t)) * 60000;   // second pass settles DST
  return new Date(t);
}
function addDaysISO(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// The "latest" snapshot is whatever the last sync produced — which, before the
// first sync of a new day, is YESTERDAY's numbers. Only treat it as today's when
// it was actually recorded today, or the app reports yesterday's steps as today's.
function healthDataIsFromToday(day = todayISO()) {
  const u = state.health?.data?.updatedAt;
  if (!u) return false;
  const d = new Date(u);
  return Number.isFinite(d.getTime()) && isoDateLocal(d) === day;
}
function healthFor(date) {
  const daily = state.health?.daily?.[date];
  if (daily && Object.keys(daily).length) return { ...daily, _source: "daily" };
  if (date === todayISO() && state.health?.data && healthDataIsFromToday()) {
    return { ...state.health.data, _source: "latest" };
  }
  return null;
}

function renderHealthSnapshot() {
  const date = healthCurrentDate || todayISO();
  const h = healthFor(date);
  const hasAny = !!(h || (state.health?.data && Object.keys(state.health.data).length) || Object.keys(state.health?.daily || {}).length);
  const configured = hasAny || !!state.settings.gistId;
  $("#health-unconfigured").classList.toggle("hidden", configured);
  $("#health-snapshot").classList.toggle("hidden", !configured);
  if (!configured) return;

  const d = h || {};
  const set = (sel, val, suffix = "") => {
    $(sel).textContent = (val == null || val === "" || Number.isNaN(+val))
      ? "—"
      : (typeof val === "number" ? (Number.isInteger(val) || suffix === " bpm" || suffix === " kcal" ? fmt(Math.round(val)) : fmt(val, 1)) : val) + suffix;
  };
  set("#h-current-hr", d.currentHR, " bpm");
  set("#h-resting-hr", d.restingHR, " bpm");
  set("#h-hrv", d.hrv, " ms");
  set("#h-spo2", d.bloodOxygen, "%");
  set("#h-steps", calSteps(d.stepsToday, date));
  set("#h-distance", d.distanceMiToday, " mi");
  set("#h-active", d.activeEnergyToday, " kcal");
  set("#h-resting-kcal", d.restingEnergyToday, " kcal");
  set("#h-exercise", d.exerciseMinutesToday, " min");
  set("#h-stand", d.standHoursToday, " hr");
  set("#h-sleep", d.sleepHours, " hr");
  const sc = sleepScoreFor(date);
  $("#h-sleep-score") && ($("#h-sleep-score").textContent = sc != null ? String(sc) : "—");
  if ($("#h-sleep-onset")) {
    if (d.sleepOnsetMin != null) {
      const mins = (d.sleepOnsetMin + 720) % 1440;
      const hh = Math.floor(mins / 60), mm = mins % 60;
      const h12 = ((hh + 11) % 12) + 1;
      $("#h-sleep-onset").textContent = `${h12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
    } else $("#h-sleep-onset").textContent = "—";
  }
  $("#h-sleep-awake") && ($("#h-sleep-awake").textContent = d.sleepAwakeMin != null ? `${d.sleepAwakeMin} min · ${d.sleepWakeups ?? 0}×` : "—");
  set("#h-weight", d.weightLbs, " lbs");
  set("#h-bodyfat", d.bodyFatPct, "%");

  let updated;
  if (!h) updated = `No Health data recorded for ${prettyDate(date)}`;
  else if (h._source === "daily" && h.updatedAt) updated = `Recorded ${relativeTime(h.updatedAt)}`;
  else updated = `Latest sync ${relativeTime(state.health.lastFetch)}`;
  if (state.health.lastError) updated += ` · ⚠ ${state.health.lastError}`;
  $("#h-updated").textContent = updated;
}

/* Gist fetch — pulls latest Apple Health snapshot pushed by the iOS Shortcut */
async function syncHealth(force = false) {
  if (!state.settings.gistId) return;
  if (!force && state.health.lastFetch && (Date.now() - state.health.lastFetch < 5 * 60 * 1000)) {
    return; // 5-min cache
  }
  try {
    const res = await fetch(`https://api.github.com/gists/${state.settings.gistId}`, {
      headers: { "Accept": "application/vnd.github+json" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const gist = await res.json();
    const file = gist.files["health.json"] || Object.values(gist.files).find(f => f.filename.endsWith(".json"));
    if (!file) throw new Error("No JSON file in gist");
    const text = file.truncated
      ? await fetch(file.raw_url).then(r => r.text())
      : file.content;
    const data = JSON.parse(text);
    state.health.data = data;
    state.health.lastFetch = Date.now();
    state.health.lastError = null;
    saveState();
    renderHealthSnapshot();
    updateBalance(healthCurrentDate || todayISO(), getNutritionFor(healthCurrentDate || todayISO()));
  } catch (e) {
    console.error("Health sync failed:", e);
    state.health.lastError = e.message;
    saveState();
    renderHealthSnapshot();
  }
}

/* ───────── Settings ───────── */
function renderSettings() {
  $("#setting-units").value = state.settings.units;
  $("#setting-theme").value = state.settings.theme;
  $("#setting-gist-id").value = state.settings.gistId || "";
  $("#gist-card")?.classList.toggle("hidden", !state.settings.gistId);
  const gI = $("#setting-step-goal"); if (gI) gI.value = state.settings.stepGoal;
  const rT = $("#setting-step-reminder"); if (rT) rT.checked = !!state.settings.stepReminder;
  const rH = $("#setting-step-reminder-hour"); if (rH) rH.value = state.settings.stepReminderHour;
  $("#app-version").textContent = APP_VERSION;
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `workout-tracker-${todayISO()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Exported");
}

function importJSON(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(reader.result);
      if (!obj.workouts || !obj.exercises) throw new Error("Missing fields");
      if (!confirm(`Replace all data with this file? (${obj.workouts.length} workouts, ${obj.exercises.length} exercises)`)) return;
      state = migrate(obj);
      activeWorkoutId = null;
      saveState();
      applyTheme();
      // Reset filter dropdowns
      $("#history-filter").innerHTML = '<option value="">All exercises</option>';
      $("#progress-exercise").innerHTML = "";
      showView("today");
      toast("Imported");
    } catch (e) {
      alert("Import failed: " + e.message);
    }
  };
  reader.readAsText(file);
}

/* ───────── Init ───────── */
function bindEvents() {
  $$(".nav-btn").forEach(b => b.onclick = () => showView(b.dataset.view));

  $("#btn-new-workout").onclick = openTemplateChooser;
  $("#btn-new-workout-empty").onclick = openTemplateChooser;
  $("#btn-template-close").onclick = closeTemplateChooser;
  $("#btn-save-workout").onclick = finishWorkout;
  $("#btn-discard-workout").onclick = discardWorkout;
  $("#btn-add-exercise").onclick = () => {
    openPicker(exId => {
      addEntry(exId);
      saveState();
      renderToday();
    });
  };
  $("#btn-picker-close").onclick = closePicker;

  $("#workout-date").addEventListener("change", e => {
    const w = getWorkout(activeWorkoutId); if (w) { w.date = e.target.value; saveState(); }
  });
  $("#workout-start").addEventListener("change", e => {
    const w = getWorkout(activeWorkoutId); if (!w) return;
    w.startTime = e.target.value;
    saveState();
    renderDuration(w);
  });
  $("#workout-end").addEventListener("change", e => {
    const w = getWorkout(activeWorkoutId); if (!w) return;
    // Setting an end time only records it — the session stays open for edits
    // (back-logging a past workout sets times before the sets are even entered).
    // A session closes via "Finish workout" or the 1-hour idle auto-save.
    w.endTime = e.target.value;
    saveState();
    renderDuration(w);
  });
  $("#workout-notes").addEventListener("input", e => {
    const w = getWorkout(activeWorkoutId); if (w) { w.notes = e.target.value; saveState(); }
  });

  $("#library-search").addEventListener("input", renderLibrary);
  $("#btn-add-library").onclick = () => openExerciseEditor(null);
  $("#btn-exercise-edit-close").onclick = () => $("#exercise-edit-modal").classList.add("hidden");

  $("#setting-units").onchange = e => { state.settings.units = e.target.value; saveState(); renderToday(); };
  $("#setting-theme").onchange = e => { state.settings.theme = e.target.value; saveState(); applyTheme(); };
  $("#btn-open-library").onclick = () => showView("library");
  $("#btn-open-templates").onclick = () => showView("templates");
  const closeDeletePanel = () => {
    $("#sync-delete-panel").classList.add("hidden");
    $("#btn-sync-delete").classList.remove("hidden");
    $("#sync-delete-pin").value = "";
    $("#sync-delete-error").textContent = "";
  };
  // Wipe local storage of user data so no data leaks to the next opener of this browser
  const wipeLocalData = () => {
    window.WorkoutNativeHealth?.stop?.();
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(OWNER_KEY);
    localStorage.removeItem("workout-tracker:previous-account");
    activeWorkoutId = null;
    state = defaultState();
    saveState();
    applyTheme();
    $("#history-filter") && ($("#history-filter").innerHTML = '<option value="">All exercises</option>');
    $("#progress-exercise") && ($("#progress-exercise").innerHTML = "");
    closeDeletePanel();
    showView("settings");
  };
  $("#btn-sync-signout").onclick = async () => {
    if (!confirm("Sign out? Everything stays in your account. This device starts empty until you sign in again.")) return;
    await window.WorkoutSync?.signOut?.();
    wipeLocalData();
    toast("Signed out");
  };
  $("#btn-sync-delete").onclick = () => {
    $("#btn-sync-delete").classList.add("hidden");
    $("#sync-delete-panel").classList.remove("hidden");
    $("#sync-delete-pin").focus();
  };
  $("#btn-sync-delete-cancel").onclick = closeDeletePanel;
  $("#btn-sync-delete-confirm").onclick = async () => {
    const pinEl = $("#sync-delete-pin");
    const errEl = $("#sync-delete-error");
    const btn = $("#btn-sync-delete-confirm");
    errEl.textContent = "";
    if (!pinEl.value) { errEl.textContent = cloudUser?.pinName ? "Enter your PIN" : "Enter your password"; return; }
    if (!confirm("Delete your account and all of its synced data? This can't be undone.")) return;
    btn.disabled = true;
    btn.textContent = "Deleting…";
    try {
      const sync = window.WorkoutSync;
      if (!sync?.deleteAccount) throw new Error("Not ready yet — try again in a moment");
      const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("Timed out — check your connection and try again")), 30000));
      await Promise.race([sync.deleteAccount(pinEl.value), timeout]);
      wipeLocalData();
      toast("Account deleted");
    } catch (e) {
      errEl.textContent = e.message || String(e);
    } finally {
      btn.disabled = false;
      btn.textContent = "Delete account";
    }
  };
  $("#btn-sync-force").onclick = () => window.WorkoutSync?.forcePush?.();
  $("#btn-templates-add").onclick = () => {
    const name = (prompt("Template name (e.g. Upper, Lower, Core)") || "").trim();
    if (!name) return;
    state.templates.push({ id: uid(), name, subtitle: "", exercises: [], updatedAt: Date.now() });
    saveState();
    renderTemplates();
  };
  $("#setting-gist-id").addEventListener("input", e => {
    state.settings.gistId = e.target.value.trim();
    saveState();
    const status = $("#setting-gist-status");
    status.textContent = state.settings.gistId ? "Saved. Switch to Health to test." : "";
  });
  $("#btn-show-shortcut-help").onclick = (e) => {
    e.preventDefault();
    $("#shortcut-help").classList.toggle("hidden");
  };

  // Health view inputs
  $("#health-date").addEventListener("change", e => {
    healthCurrentDate = e.target.value;
    renderHealth();
  });
  ["protein","carbs","fat"].forEach(k => {
    $(`#m-${k}`).addEventListener("input", e => {
      const date = healthCurrentDate || todayISO();
      const n = upsertNutrition(date, { [k]: e.target.value });
      updateMacroDisplay(n);
      updateBalance(date, n);
    });
  });
  $("#m-notes").addEventListener("input", e => {
    upsertNutrition(healthCurrentDate || todayISO(), { notes: e.target.value });
  });
  const goalInp = $("#setting-step-goal");
  if (goalInp) goalInp.onchange = e => {
    const v = Math.max(1000, Math.round(parseNum(e.target.value)));
    state.settings.stepGoal = v || 10000; e.target.value = state.settings.stepGoal;
    saveState(); refreshSteps();
  };
  const remT = $("#setting-step-reminder");
  if (remT) remT.onchange = async e => {
    state.settings.stepReminder = e.target.checked;
    saveState();
    const bridge = window.Capacitor?.Plugins?.StreakBridge;
    if (e.target.checked && bridge) {
      try { const r = await bridge.requestNotifications(); if (r && r.granted === false) toast("Notifications are off in iOS Settings"); }
      catch {}
    }
    refreshSteps();
  };
  const wkG = $("#setting-workout-goal");
  if (wkG) wkG.onchange = e => {
    state.settings.workoutGoalPerWeek = Math.min(14, Math.max(1, Math.round(parseNum(e.target.value)) || 3));
    e.target.value = state.settings.workoutGoalPerWeek;
    saveState(); refreshSteps();
  };
  const remH = $("#setting-step-reminder-hour");
  if (remH) remH.onchange = e => { state.settings.stepReminderHour = Math.min(22, Math.max(8, parseInt(e.target.value) || 19)); e.target.value = state.settings.stepReminderHour; saveState(); refreshSteps(); };

  const calPair = [["#setting-cal-apple", "stepCalApple"], ["#setting-cal-actual", "stepCalActual"]];
  calPair.forEach(([sel, key]) => {
    const el = $(sel);
    if (el) el.onchange = e => {
      const v = parseNum(e.target.value);
      state.settings[key] = v > 0 ? v : null;
      noteStepCalibration();
      saveState(); refreshSteps();
    };
  });

  // Long-term goal: a step total between two dates. Clearing the total removes it.
  const lgTarget = $("#setting-long-target"), lgStart = $("#setting-long-start"), lgEnd = $("#setting-long-end");
  const saveLongGoal = () => {
    const target = Math.round(parseTarget(lgTarget.value));   // steps are whole
    if (target > 0) {
      const start = lgStart.value || todayISO();
      let end = lgEnd.value || `${start.slice(0, 4)}-12-31`;
      if (end < start) end = `${start.slice(0, 4)}-12-31`;
      state.settings.stepLongGoal = { target, start, end };
    } else {
      state.settings.stepLongGoal = null;
    }
    const plan = state.settings.stepLongGoal;
    lgTarget.value = plan ? plan.target.toLocaleString() : "";
    lgStart.value = plan ? plan.start : "";
    lgEnd.value = plan ? plan.end : "";
    saveState();
    syncLongGoalFields();
    renderSteps();
    refreshSteps();
  };
  [lgTarget, lgStart, lgEnd].forEach(el => { if (el) el.onchange = saveLongGoal; });
  const lgClear = $("#btn-long-clear");
  if (lgClear) lgClear.onclick = () => {
    state.settings.stepLongGoal = null;
    saveState();
    syncLongGoalFields();
    renderSteps();
    refreshSteps();
  };

  const bwBtn = $("#btn-bw-log");
  if (bwBtn) bwBtn.onclick = () => {
    const v = $("#bw-input").value;
    const d = $("#bw-date").value || todayISO();
    if (!logBodyweight(v, d)) { toast("Enter a weight"); return; }
    $("#bw-input").value = "";
    toast("Body weight logged");
    renderHealth();
  };
  ["height","weight","age"].forEach(k => {
    $(`#p-${k}`).addEventListener("input", e => {
      state.profile[k] = parseNum(e.target.value);
      saveState();
      updateProfileDisplay(state.profile);
      updateBalance(healthCurrentDate || todayISO(), getNutritionFor(healthCurrentDate || todayISO()));
    });
  });
  ["sex","activity"].forEach(k => {
    $(`#p-${k}`).addEventListener("change", e => {
      state.profile[k] = e.target.value;
      saveState();
      updateProfileDisplay(state.profile);
      updateBalance(healthCurrentDate || todayISO(), getNutritionFor(healthCurrentDate || todayISO()));
    });
  });
  $("#btn-health-refresh").onclick = () => syncHealth(true);
  const bfBtn = $("#btn-health-backfill");
  if (bfBtn) bfBtn.onclick = () => runFullBackfill(bfBtn);
  ["protein", "cal"].forEach(k => {
    const el = $(`#p-goal-${k}`); if (!el) return;
    el.addEventListener("input", e => {
      state.profile.goals = state.profile.goals || {};
      state.profile.goals[k === "cal" ? "calories" : "protein"] = parseNum(e.target.value) || null;
      saveState();
      updateMacroDisplay(getNutritionFor(healthCurrentDate || todayISO()));
    });
  });
  const nutBtn = $("#btn-nutrition-sync");
  if (nutBtn) nutBtn.onclick = async () => {
    if (!window.WorkoutNativeHealth?.syncNutrition) return;
    const label = nutBtn.textContent; nutBtn.disabled = true; nutBtn.textContent = "Reading Apple Health…";
    try {
      const n = await window.WorkoutNativeHealth.syncNutrition(14);
      toast(n ? `Nutrition synced · ${n} day${n === 1 ? "" : "s"}` : "No nutrition entries found in Health yet");
    } catch (e) { toast("Couldn't read nutrition: " + (e?.message || e)); }
    finally { nutBtn.disabled = false; nutBtn.textContent = label; renderHealth(); }
  };

  // Native HealthKit: first tap triggers the iOS permission sheet, then syncs.
  const runNativeHealthSync = async (btn, statusEl) => {
    if (!window.WorkoutNativeHealth?.isNative) return;
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = "Syncing…";
    if (statusEl) statusEl.textContent = "";
    try {
      await window.WorkoutNativeHealth.syncNow();   // merges into state + saveState()
      renderHealth();
      const got = state.health?.data && Object.keys(state.health.data).length > 1;
      if (got) toast("Apple Health synced");
      else if (statusEl) statusEl.textContent = "No data came back. Check Settings → Health → Data Access & Devices → Sets & Steps.";
    } catch (e) {
      if (statusEl) statusEl.textContent = "⚠ " + (e?.message || e);
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  };
  const connectBtn = $("#btn-health-connect");
  if (connectBtn) connectBtn.onclick = () => runNativeHealthSync(connectBtn, $("#health-connect-status"));
  const syncNowBtn = $("#btn-health-sync-now");
  if (syncNowBtn) syncNowBtn.onclick = () => runNativeHealthSync(syncNowBtn, null);

  // Steps tab: re-read HealthKit on demand — step totals first, then the rest.
  const stepsSyncBtn = $("#btn-steps-sync");
  if (stepsSyncBtn) stepsSyncBtn.onclick = async () => {
    const label = stepsSyncBtn.textContent;
    stepsSyncBtn.disabled = true; stepsSyncBtn.textContent = "Syncing\u2026";
    try {
      await refreshSteps();
      if (window.WorkoutNativeHealth?.isNative) {
        try { await window.WorkoutNativeHealth.syncNow(); renderHealth(); } catch (e) { /* steps still updated */ }
      }
      const v = stepView();
      toast(`${fmt(v.todaySteps)} steps today`);
    } finally {
      stepsSyncBtn.disabled = false; stepsSyncBtn.textContent = label;
    }
  };

  $("#btn-export").onclick = exportJSON;
  $("#btn-import").onclick = () => $("#import-file").click();
  $("#import-file").onchange = e => { if (e.target.files[0]) importJSON(e.target.files[0]); };
  $("#btn-wipe").onclick = () => {
    if (!confirm("Erase ALL workouts, exercises, and settings? This cannot be undone.")) return;
    if (!confirm("Are you absolutely sure?")) return;
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    activeWorkoutId = null;
    saveState();
    applyTheme();
    $("#history-filter").innerHTML = '<option value="">All exercises</option>';
    $("#progress-exercise").innerHTML = "";
    showView("today");
    toast("All data erased");
  };

  // Close modal on backdrop click
  $$(".modal").forEach(m => {
    m.addEventListener("click", e => { if (e.target === m) m.classList.add("hidden"); });
  });

  // Watch system theme
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
      if (state.settings.theme === "auto") applyTheme();
    });
  }
}

// Register service worker for offline + PWA install (which protects iOS data
// from the 7-day Safari purge once added to home screen)
function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("./service-worker.js").catch(err => {
    console.warn("SW registration failed:", err);
  });
}

// Ask the browser to keep our data even under storage pressure
function requestPersistentStorage() {
  if (!navigator.storage || !navigator.storage.persist) return;
  navigator.storage.persist().then(granted => {
    console.log("Persistent storage granted:", granted);
  });
}

// Banner reminding iOS Safari users to Add to Home Screen (one-time, dismissible)
function maybeShowInstallBanner() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  const isStandalone = window.navigator.standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches;
  if (!isIOS || isStandalone) return;
  if (localStorage.getItem("install-banner-dismissed")) return;
  const banner = document.getElementById("install-banner");
  if (banner) banner.classList.remove("hidden");
}

/* ───────── Native HealthKit bridge (see capacitor-health.js) ───────── */
// Called by the native shell with freshly read HealthKit metrics. Merges into
// state.health.data; saveState() pushes to Firestore via the normal sync path.
// Historical backfill: merge {date: metrics} into daily history. Live-synced
// values win over backfilled ones for the same date+field.
window.__applyDailyBackfill = (map) => {
  if (!map || typeof map !== "object") return;
  state.health = state.health || { lastFetch: null, data: null, lastError: null, daily: {} };
  state.health.daily = state.health.daily || {};
  const now = Date.now();
  for (const [date, vals] of Object.entries(map)) {
    const existing = state.health.daily[date] || {};
    state.health.daily[date] = { ...vals, ...existing, updatedAt: Math.max(existing.updatedAt || 0, now) };
  }
  state.health.backfilledAt = now;
  saveState();
};

// Enrich past workouts (with start+end times) from their HealthKit window,
// then stamp sleep context now that daily history exists.
async function backfillWorkoutHealth(onProgress) {
  const native = window.WorkoutNativeHealth;
  if (!native?.isNative) return 0;
  const targets = state.workouts.filter(w => w.id !== activeWorkoutId && w.startTime && w.endTime && !(w.health && w.health.avgHR));
  let i = 0, hit = 0;
  for (const w of targets) {
    onProgress?.(++i, targets.length);
    try {
      const data = await native.enrichWorkout({ date: w.date, startTime: w.startTime, endTime: w.endTime });
      if (data) { w.health = { ...data, ...(w.health || {}) }; hit++; }
    } catch (e) { console.warn("workout enrich failed:", e?.message || e); }
    attachDailyContext(w);
    w.updatedAt = Date.now();
  }
  // Sleep context for workouts without times, too
  state.workouts.forEach(w => { if (w.id !== activeWorkoutId) attachDailyContext(w); });
  saveState();
  return hit;
}

async function runFullBackfill(btn) {
  const native = window.WorkoutNativeHealth;
  if (!native?.isNative) { toast("Open the iPhone app to backfill"); return; }
  const label = btn ? (t) => { btn.disabled = true; btn.textContent = t; } : () => {};
  try {
    // Cover back to the earliest workout (+ a 2-week sleep-baseline runway)
    const earliest = state.workouts.map(w => w.date).sort()[0] || todayISO();
    const days = Math.min(730, Math.max(90, Math.ceil((Date.now() - Date.parse(earliest)) / 86400000) + 14));
    label("Reading Apple Health…");
    const daysFilled = await native.backfillHistory(days, (stage) => label(`Reading ${stage}…`));
    label("Matching workouts…");
    const enriched = await backfillWorkoutHealth((i, n) => label(`Workout ${i}/${n}…`));
    toast(`Backfilled ${daysFilled} days · ${enriched} workouts enriched`);
    renderHealth();
  } catch (e) {
    toast("Backfill failed: " + (e?.message || e));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "Backfill Apple Health history"; }
  }
}

window.__applyNativeHealth = (metrics) => {
  if (!metrics || typeof metrics !== "object") return;
  state.health = state.health || { lastFetch: null, data: null, lastError: null, daily: {} };
  state.health.daily = state.health.daily || {};
  const now = Date.now();
  state.health.data = { ...(state.health.data || {}), ...metrics, updatedAt: new Date(now).toISOString() };
  // Daily history keyed by local date — "today" metrics (steps/kcal) accumulate
  // through the day, so later syncs overwrite earlier ones for the same date.
  const today = todayISO();
  const prevDay = state.health.daily[today] || {};
  state.health.daily[today] = { ...prevDay, ...metrics, updatedAt: now, tz: prevDay.tz || currentTZ() };
  state.health.lastFetch = now;
  state.health.lastError = null;
  saveState();
  refreshSteps();
  if (document.querySelector("#view-health.active")) renderHealth();
};

// Called by the native shell with per-day totals read from Apple Health
// (written there by MyFitnessPal / Cronometer / any food logger).
window.__applyNativeNutrition = (days) => {
  if (!days || typeof days !== "object") return;
  let touched = 0;
  for (const [date, vals] of Object.entries(days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const clean = {};
    for (const k of ["calories", "protein", "carbs", "fat"]) if (Number.isFinite(vals[k])) clean[k] = Math.round(vals[k]);
    if (!Object.keys(clean).length) continue;
    let n = state.nutrition.find(x => x.date === date);
    if (!n) { n = { date, protein: "", carbs: "", fat: "", notes: "" }; state.nutrition.push(n); }
    n.health = { ...clean, syncedAt: Date.now() };
    n.updatedAt = Date.now();
    touched++;
  }
  state.nutritionSyncedAt = Date.now();
  if (touched) saveState();
  if (document.querySelector("#view-health.active")) renderHealth();
};
function renderNutritionSyncStatus() {
  const el = $("#nutrition-sync-status"); if (!el) return;
  el.textContent = state.nutritionSyncedAt ? `Last nutrition sync ${relativeTime(state.nutritionSyncedAt)}` : "Not synced yet";
}

/* ───────── Cloud sync bridge (Firebase — see firebase-sync.js) ───────── */
let cloudUser = null;
let cloudLastPushed = null;
let cloudError = null;

window.__getState = () => state;

// Whose data this phone holds. Signing out clears it; if a session ends any other way, this keeps
// the next account from being handed the last one's data.
const OWNER_KEY = "workout-tracker:owner";
let joiningAccount = false;   // this phone's data was made without an account and is being added to one
window.__onAuthChanged = (user) => {
  if (user) {
    const owner = localStorage.getItem(OWNER_KEY);
    if (owner && owner !== user.uid) {
      try { localStorage.setItem("workout-tracker:previous-account", JSON.stringify(state)); } catch {}
      state = defaultState();
      activeWorkoutId = null;
      saveStateLocalOnly();
    }
    joiningAccount = !owner && !!state.starter;
    localStorage.setItem(OWNER_KEY, user.uid);
  }
  cloudUser = user;
  renderSyncCard();
  window.Account?.onAuth(user);
  window.Friends?.onAuth(user);
};
window.accountEmail = () => (cloudUser && !cloudUser.pinName ? cloudUser.email : "");
window.isPristineState = () => isPristine(state);

// Apply an inbound cloud state by MERGING it with local. Pushes back only if
// the merge produced something the cloud doesn't already have (so two devices
// converge and go quiet instead of echoing pushes at each other).
function adoptCloudState(remoteState, { toastMsg } = {}) {
  const remote = migrate(JSON.parse(JSON.stringify(remoteState)));
  // A phone with nothing of its own takes the account's copy whole (so its starter lists and default
  // settings don't overwrite anything), keeping only the steps it has read itself. One used before
  // signing in brings what was logged, and the account's settings, profile and splits stand.
  let local = state;
  if (isPristine(state)) local = { ...remote, health: { ...remote.health, daily: { ...(state.health?.daily || {}), ...(remote.health?.daily || {}) } } };
  else if (joiningAccount) local = { ...state, lastModified: 0, templates: (state.templates || []).filter(t => t.updatedAt) };
  joiningAccount = false;
  const merged = migrate(mergeStates(local, remote));
  const changedVsRemote = stateFingerprint(merged) !== stateFingerprint(remote);
  const changedVsLocal  = stateFingerprint(merged) !== stateFingerprint(state);
  state = merged;
  // If the in-progress workout vanished in the merge (deleted elsewhere), drop it
  if (activeWorkoutId && !state.workouts.find(w => w.id === activeWorkoutId)) activeWorkoutId = null;
  if (changedVsRemote) saveState(); else saveStateLocalOnly();
  if (changedVsLocal) {
    // Dropdown caches rebuild on next render
    const hf = document.getElementById("history-filter"); if (hf) hf.innerHTML = '<option value="">All exercises</option>';
    const pe = document.getElementById("progress-exercise"); if (pe) pe.innerHTML = "";
    const active = document.querySelector(".view.active");
    showView(active ? active.id.replace("view-", "") : "today");
    if (toastMsg) toast(toastMsg);
    refreshSteps();
  }
  return { changedVsRemote, changedVsLocal };
}

window.__onCloudMerge = ({ direction, remote }) => {
  if (direction === "pull" && remote) {
    const r = adoptCloudState(remote, { toastMsg: "Synced with cloud" });
    if (!r.changedVsLocal) toast("Up to date");
  } else if (direction === "push" && state.workouts.length) {
    toast("Uploaded workouts to cloud");
  }
  window.Friends?.ready();
};

window.__onCloudUpdated = (remoteState) => {
  adoptCloudState(remoteState, { toastMsg: "Updated from another device" });
};

window.__onSyncStatus = (s) => {
  const wasOffline = !syncStatus.online;
  syncStatus = { ...syncStatus, ...s };
  updateSavedIndicator();
  renderSyncCard();
  if (wasOffline && syncStatus.online) toast("Back online — syncing");
};

window.__onCloudPushed = () => {
  cloudLastPushed = Date.now();
  cloudError = null;
  renderSyncCard();
};

window.__onCloudError = (msg) => {
  cloudError = msg;
  renderSyncCard();
};

function renderSyncCard() {
  const signedIn = !!cloudUser;
  const outEl = document.getElementById("sync-signed-out");
  const inEl = document.getElementById("sync-signed-in");
  if (!outEl || !inEl) return;
  outEl.classList.toggle("hidden", signedIn);
  inEl.classList.toggle("hidden", !signedIn);
  document.getElementById("backup-note")?.classList.toggle("hidden", signedIn);
  if (!signedIn) return;
  // Name + PIN accounts have a placeholder address: show the name, not the plumbing.
  const pin = !!cloudUser.pinName;
  const name = cloudUser.name || (pin ? cloudUser.pinName : cloudUser.email.split("@")[0]);
  document.getElementById("sync-name").textContent = name;
  document.getElementById("sync-email").textContent = pin ? "Signed in with name and PIN" : cloudUser.email;
  document.getElementById("sync-avatar").textContent = name.trim().charAt(0).toUpperCase();
  document.getElementById("btn-password").classList.toggle("hidden", pin);
  if (document.getElementById("add-email-panel").classList.contains("hidden"))
    document.getElementById("btn-add-email").classList.toggle("hidden", !pin);
  document.getElementById("sync-delete-label").textContent = pin ? "4-digit PIN" : "Password";
  const secret = document.getElementById("sync-delete-pin");
  secret.inputMode = pin ? "numeric" : "text";
  let status = "Synced";
  if (cloudLastPushed) status = `Last sync ${relativeTime(cloudLastPushed)}`;
  if (syncStatus.pendingPush) status = "Changes waiting to sync…";
  if (!syncStatus.online) status = "Offline — will sync when you're back";
  if (cloudError) status = `⚠ ${cloudError}`;
  document.getElementById("sync-status").textContent = status;
}
setInterval(renderSyncCard, 15000);

// True when running inside the Capacitor iOS shell (vs. a browser / PWA).
const isNativeApp = () => !!(window.Capacitor?.isNativePlatform?.());

function init() {
  applyTheme();
  // With the shell not insetting the page, a Dynamic Island or notch phone reports a safe area of 40pt or more at the top
  // and the title can start right under the status bar; anywhere else the header keeps a plain margin. The shell gives the
  // page its insets a moment after the first script runs, so the probe stays and the class follows whatever it measures.
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const markIsland = () => document.documentElement.classList.toggle("island", probe.offsetHeight >= 40);
  markIsland();
  if (window.ResizeObserver) new ResizeObserver(markIsland).observe(probe);
  window.addEventListener("resize", markIsland);
  bindEvents();
  bindGoals();
  bindRewards();
  bindAnalytics();
  // The service worker is the offline layer for BOTH the web PWA and the
  // native shell (which loads the live site in remote mode — WKAppBoundDomains
  // makes SWs available there). Only the legacy bundled capacitor:// scheme
  // has no use for it.
  if (location.protocol !== "capacitor:") registerServiceWorker();
  if (!isNativeApp()) {
    requestPersistentStorage();
    maybeShowInstallBanner();
  } else {
    document.documentElement.classList.add("native");
    setTimeout(refreshSteps, 800);
  }

  // Reset inactivity timer on any user interaction
  ["input", "click", "touchstart"].forEach(ev => {
    document.addEventListener(ev, resetInactivityTimer, { passive: true });
  });

  // Dismiss install banner
  const dismissInstall = document.getElementById("btn-dismiss-install");
  if (dismissInstall) {
    dismissInstall.onclick = () => {
      localStorage.setItem("install-banner-dismissed", "1");
      document.getElementById("install-banner").classList.add("hidden");
    };
  }

  // Safety-net saves so iOS Safari can't drop unsaved state when backgrounded
  const flushOnHide = () => {
    saveStateLocalOnly();
    if (window.WorkoutSync?.hasPendingPush?.()) window.WorkoutSync.forcePush();
  };
  // Any return to the app refreshes the widget snapshot, whatever tab is showing —
// the widget must never be able to disagree with what the app knows.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) setTimeout(refreshSteps, 300);
}, { capture: true });

document.addEventListener("visibilitychange", () => { if (document.hidden) flushOnHide(); });
  window.addEventListener("pagehide", flushOnHide);
  window.addEventListener("beforeunload", flushOnHide);

  // Accept ?gist=<id> in the URL to auto-configure on first tap
  const urlGist = new URL(location.href).searchParams.get("gist");
  if (urlGist && urlGist !== state.settings.gistId) {
    state.settings.gistId = urlGist;
    saveState();
    toast("Apple Health gist configured");
    history.replaceState({}, "", location.pathname);
  }
  // One-time automatic history backfill: runs quietly once HealthKit is
  // already authorized, so past workouts and nights fill in without a tap.
  if (window.WorkoutNativeHealth?.isNative) {
    setTimeout(() => {
      if (!state.health?.backfilledAt && window.WorkoutNativeHealth.authorized?.()) {
        runFullBackfill(document.getElementById("btn-health-backfill"));
      }
    }, 6000);
  }

  // Kick off a background Health sync if a Gist is configured
  if (state.settings.gistId) syncHealth();
  // If there's an in-progress workout (last one with empty entries from a refresh), revive it
  const inProgress = state.workouts.find(w => w.date === todayISO() && w.entries.length > 0 && w.entries.some(e => e.sets.some(s => s.load === "" && s.reps === "")));
  // Don't auto-revive — make user explicitly start. activeWorkoutId stays null.
  scheduleCheers(2500);                  // XP for rings already closed, even before anything is saved
  showView("steps");
}

init();
