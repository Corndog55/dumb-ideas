// Workout Log: tap-only logger for Cory's home equipment. Data lives on the server.

// ---------- equipment ----------
const DUMBBELL = { min: 10, max: 80, step: 10, addOn: 1.25, addOns: 4 }; // per dumbbell
const BARBELL = { bar: 35, max: 255, step: 5 }; // total on the bar
const REP_QUICK = [5, 8, 10, 12, 15];
const KIND_LABEL = { barbell: "Barbell", dumbbell: "Dumbbells", bodyweight: "Bodyweight", treadmill: "Treadmill", rower: "Rower" };
const CARDIO = {
  treadmill: [
    { key: "minutes", label: "Time", unit: "min", small: 1, big: 5, max: 300, start: 20 },
    { key: "distance", label: "Distance", unit: "mi", small: 0.1, big: 0.5, max: 50, start: 1 },
    { key: "incline", label: "Incline", unit: "%", small: 0.5, big: 2, max: 15, start: 0 },
  ],
  rower: [
    { key: "minutes", label: "Time", unit: "min", small: 1, big: 5, max: 300, start: 15 },
    { key: "distance", label: "Distance", unit: "m", small: 100, big: 500, max: 50000, start: 2000 },
  ],
};
const isCardio = (kind) => kind in CARDIO;
// How exercises are grouped in the pickers.
const GROUPS = [["Barbell", ["barbell"]], ["Dumbbells", ["dumbbell"]], ["Bodyweight", ["bodyweight"]], ["Cardio", ["treadmill", "rower"]]];

// ---------- tiny DOM helper ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid);
  return el;
}
const btn = (label, onclick, cls = "") => h("button", { class: `btn ${cls}`, type: "button", onclick }, label);

// ---------- dates and numbers ----------
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());
const parseIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const shiftDate = (s, days) => { const d = parseIso(s); d.setDate(d.getDate() + days); return iso(d); };
const niceDate = (s) => parseIso(s).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
const round = (n) => Math.round(n * 100) / 100;
const fmt = (n) => String(round(n));
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "ex";

// ---------- state ----------
let data = { exercises: [], routines: [], sessions: [] };
let view = "today";
let date = today();
const drafts = {}; // `${date}|${exerciseId}` -> next set values in the picker
let lastLogAt = 0;
let sheet = null; // open bottom sheet element
let pending = new Set(); // session ids waiting to save
let setupDirty = false;
let passcode = "";
try { passcode = localStorage.getItem("workout-passcode") || ""; } catch {}

const main = document.getElementById("main");
const syncEl = document.getElementById("sync");
const exById = (id) => data.exercises.find((x) => x.id === id) || { id, name: id, kind: "bodyweight" };
const sessionFor = (d) => data.sessions.find((s) => s.date === d);
const sessionId = (d) => `s-${d}`;

// ---------- server ----------
async function api(path, opts = {}) {
  const r = await fetch(path, {
    ...opts,
    headers: { "content-type": "application/json", "x-passcode": passcode, ...(opts.headers || {}) },
  });
  if (r.status === 401) { showLock(""); throw new Error("locked"); }
  if (r.status === 429) { showLock("Too many wrong tries. Wait 15 minutes."); throw new Error("locked"); }
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `HTTP ${r.status}`);
  return r.json();
}

function setSync(text, err = false) {
  syncEl.textContent = text;
  syncEl.classList.toggle("err", err);
}

async function flush() {
  if ((!pending.size && !setupDirty) || main.querySelector(".lock")) return;
  setSync("Saving…");
  try {
    if (setupDirty) {
      await api("/api/setup", { method: "PUT", body: JSON.stringify({ exercises: data.exercises, routines: data.routines }) });
      setupDirty = false;
    }
    for (const id of [...pending]) {
      const s = data.sessions.find((x) => x.id === id);
      if (s) await api(`/api/sessions/${id}`, { method: "PUT", body: JSON.stringify(s) });
      else await api(`/api/sessions/${id}`, { method: "DELETE" });
      pending.delete(id);
    }
    setSync("Saved");
  } catch (e) {
    if (e.message !== "locked") setSync("Not saved yet, retrying…", true);
  }
}
setInterval(flush, 5000);

function saveSession(d) { pending.add(sessionId(d)); flush(); }
function saveSetup() { setupDirty = true; flush(); }

async function load() {
  try {
    const auth = await fetch("/api/auth").then((r) => r.json());
    if (auth.required && !passcode) return showLock("");
    data = await api("/api/data");
    setSync("");
    render();
  } catch (e) {
    if (e.message !== "locked") { main.replaceChildren(h("p", { class: "center muted" }, "Can't reach the server. Pull down to retry.")); }
  }
}

// Pick up changes made on another device when this tab comes back.
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible" || pending.size || setupDirty || sheet) return;
  try { data = await api("/api/data"); render(); } catch {}
});

// ---------- passcode screen ----------
function showLock(msg) {
  const input = h("input", { type: "password", autocomplete: "current-password", placeholder: "Passcode", inputmode: "text" });
  const go = async () => {
    passcode = input.value.trim();
    try { localStorage.setItem("workout-passcode", passcode); } catch {}
    load();
  };
  input.addEventListener("keydown", (e) => e.key === "Enter" && go());
  main.replaceChildren(h("div", { class: "lock" },
    h("h2", {}, "🔒 Enter passcode"),
    h("p", { class: "muted" }, "Asked once on each device."),
    input, h("p", { class: "err" }, msg || (passcode ? "That passcode didn't work." : "")),
    btn("Unlock", go, "primary wide")));
  try { localStorage.removeItem("workout-passcode"); } catch {}
  passcode = "";
  input.focus();
}

// ---------- history lookups ----------
const sortedSessions = () => [...data.sessions].sort((a, b) => b.date.localeCompare(a.date));

function lastSetBefore(exerciseId, d) {
  for (const s of sortedSessions()) {
    if (s.date >= d) continue;
    const e = s.entries.find((x) => x.exerciseId === exerciseId);
    if (e?.sets.length) return e.sets[e.sets.length - 1];
  }
  return null;
}

function defaultsFor(ex) {
  if (ex.kind === "dumbbell") return { weight: 20, reps: 10 };
  if (ex.kind === "barbell") return { weight: 65, reps: 8 };
  if (ex.kind === "bodyweight") return { reps: 10 };
  return Object.fromEntries(CARDIO[ex.kind].map((f) => [f.key, f.start]));
}

function draftFor(entry) {
  const key = `${date}|${entry.exerciseId}`;
  if (!drafts[key]) {
    const ex = exById(entry.exerciseId);
    const prev = entry.sets[entry.sets.length - 1] || lastSetBefore(entry.exerciseId, date) || defaultsFor(ex);
    drafts[key] = { ...defaultsFor(ex), ...prev };
  }
  return drafts[key];
}

function describeSet(kind, s) {
  if (isCardio(kind)) {
    return CARDIO[kind].filter((f) => s[f.key] != null && !(f.key === "incline" && !s[f.key]))
      .map((f) => `${fmt(s[f.key])} ${f.unit}`).join(" · ");
  }
  if (kind === "bodyweight") return `${fmt(s.reps)} reps`;
  return `${fmt(s.weight)} × ${fmt(s.reps)}`;
}

// ---------- pickers ----------
function stepper(label, value, unit, small, big, set, note) {
  return h("div", {},
    h("div", { class: "lbl" }, h("span", {}, label), note ? h("span", {}, note) : null),
    h("div", { class: "stepper" },
      btn(`−${fmt(big)}`, () => set(value - big)),
      btn(`−${fmt(small)}`, () => set(value - small)),
      h("div", { class: "val" }, fmt(value), h("small", {}, unit)),
      btn(`+${fmt(small)}`, () => set(value + small)),
      btn(`+${fmt(big)}`, () => set(value + big))));
}

function dumbbellPicker(d) {
  const addOns = clamp(Math.round(((d.weight - DUMBBELL.min) % DUMBBELL.step) / DUMBBELL.addOn), 0, DUMBBELL.addOns);
  const base = round(d.weight - addOns * DUMBBELL.addOn);
  const bases = [];
  for (let w = DUMBBELL.min; w <= DUMBBELL.max; w += DUMBBELL.step) bases.push(w);
  const setW = (b, a) => { d.weight = round(b + a * DUMBBELL.addOn); render(); };
  return h("div", {},
    h("div", { class: "lbl" }, h("span", {}, "Weight per dumbbell"), h("span", {}, h("b", {}, `${fmt(d.weight)} lb`))),
    h("div", { class: "grid g4" }, bases.map((w) => btn(String(w), () => setW(w, addOns), w === base ? "on" : ""))),
    h("div", { class: "lbl" }, h("span", {}, "Magnetic add-ons (1.25 lb each)")),
    h("div", { class: "grid g5" }, Array.from({ length: DUMBBELL.addOns + 1 }, (_, a) =>
      btn(a ? `+${fmt(a * DUMBBELL.addOn)}` : "None", () => setW(base, a), a === addOns ? "on" : ""))));
}

function barbellPicker(d) {
  const set = (w) => { d.weight = clamp(round(w), BARBELL.bar, BARBELL.max); render(); };
  const side = round((d.weight - BARBELL.bar) / 2);
  return h("div", {},
    stepper("Total weight (bar included)", d.weight, "lb", BARBELL.step, 25, set, `${fmt(side)} lb per side`),
    h("div", { class: "row", style: "margin-top:6px" },
      [BARBELL.bar, 45, 65, 95, 135, 185, 225].map((w) => btn(w === BARBELL.bar ? "Empty bar" : String(w), () => set(w), `small ${w === d.weight ? "on" : ""}`))));
}

function repsPicker(d) {
  const set = (r) => { d.reps = clamp(Math.round(r), 1, 100); render(); };
  return h("div", {},
    stepper("Reps", d.reps, "reps", 1, 5, set),
    h("div", { class: "grid g5", style: "margin-top:6px" }, REP_QUICK.map((r) => btn(String(r), () => set(r), `small ${r === d.reps ? "on" : ""}`))));
}

function cardioPicker(kind, d) {
  return CARDIO[kind].map((f) =>
    stepper(f.label, d[f.key], f.unit, f.small, f.big, (v) => { d[f.key] = clamp(round(v), 0, f.max); render(); }));
}

// ---------- Log view ----------
function renderToday() {
  const session = sessionFor(date);
  const isToday = date === today();
  const out = [
    h("div", { class: "datebar" },
      btn("‹", () => { date = shiftDate(date, -1); render(); }),
      h("div", { class: "label" }, isToday ? "Today" : niceDate(date), h("small", {}, isToday ? niceDate(date) : h("a", { href: "#", onclick: (e) => { e.preventDefault(); date = today(); render(); } }, "Back to today"))),
      btn("›", () => { date = shiftDate(date, 1); render(); }, ""),
    ),
  ];

  if (!session?.entries.length) {
    out.push(h("p", { class: "muted center" }, "Nothing logged yet. Start a routine or add an exercise."));
    if (data.routines.length) {
      out.push(h("h2", {}, "Start a routine"),
        h("div", { class: "grid g2" }, data.routines.map((r) => btn(r.name, () => startRoutine(r), "primary"))));
    }
  } else {
    for (const entry of session.entries) out.push(entryCard(session, entry));
  }
  out.push(h("div", { style: "margin-top:16px" }, btn("+ Add exercise", () => openExercisePicker((id) => addEntry(id)), "wide")));
  return out;
}

function ensureSession() {
  let s = sessionFor(date);
  if (!s) { s = { id: sessionId(date), date, entries: [] }; data.sessions.push(s); }
  return s;
}

function addEntry(exerciseId) {
  const s = ensureSession();
  if (!s.entries.some((e) => e.exerciseId === exerciseId)) s.entries.push({ exerciseId, sets: [] });
  openEntry = `${date}|${exerciseId}`;
  saveSession(date);
  render();
}

function startRoutine(r) {
  const s = ensureSession();
  for (const id of r.exerciseIds) if (!s.entries.some((e) => e.exerciseId === id)) s.entries.push({ exerciseId: id, sets: [] });
  saveSession(date);
  render();
}

let confirmKey = null; // chip or button waiting for a second tap
function twoTap(key, action) {
  if (confirmKey === key) { confirmKey = null; action(); }
  else { confirmKey = key; setTimeout(() => { if (confirmKey === key) { confirmKey = null; render(); } }, 3000); }
  render();
}

let openEntry = null; // `${date}|${exerciseId}` of the card showing its full picker
function isOpen(session, entry) {
  const key = `${date}|${entry.exerciseId}`;
  if (session.entries.some((e) => `${date}|${e.exerciseId}` === openEntry)) return openEntry === key;
  // Nothing chosen yet: open the first exercise with no sets, else the last one.
  const first = session.entries.find((e) => !e.sets.length) || session.entries[session.entries.length - 1];
  return first === entry;
}

function entryCard(session, entry) {
  const ex = exById(entry.exerciseId);
  const d = draftFor(entry);
  const cardio = isCardio(ex.kind);
  const removeKey = `rm|${entry.exerciseId}`;
  const sets = entry.sets.map((s, i) => {
    const key = `set|${entry.exerciseId}|${i}`;
    return h("span", { class: `chip ${confirmKey === key ? "confirm" : ""}`, onclick: () => twoTap(key, () => {
      entry.sets.splice(i, 1);
      saveSession(date);
    }) }, confirmKey === key ? "Tap to delete" : `${i + 1}. ${describeSet(ex.kind, s)}`);
  });
  const log = () => {
    const set = cardio ? Object.fromEntries(CARDIO[ex.kind].map((f) => [f.key, d[f.key]]))
      : ex.kind === "bodyweight" ? { reps: d.reps } : { weight: d.weight, reps: d.reps };
    entry.sets.push(set);
    openEntry = `${date}|${entry.exerciseId}`;
    lastLogAt = Date.now();
    navigator.vibrate?.(25);
    saveSession(date);
    render();
  };
  const open = isOpen(session, entry);
  const logLabel = cardio ? (entry.sets.length ? "Log another" : "Log it") : `Log set ${entry.sets.length + 1}`;
  const nextSet = cardio ? Object.fromEntries(CARDIO[ex.kind].map((f) => [f.key, d[f.key]])) : d;
  return h("section", { class: "card" },
    h("div", { class: "card-head" },
      h("h3", {}, ex.name),
      h("span", { class: "muted", style: "font-size:.85rem" }, KIND_LABEL[ex.kind]),
      btn(confirmKey === removeKey ? "Remove?" : "✕", () => twoTap(removeKey, () => {
        session.entries = session.entries.filter((e) => e !== entry);
        if (!session.entries.length) data.sessions = data.sessions.filter((s) => s !== session);
        saveSession(date);
      }), "small ghost danger")),
    entry.sets.length ? h("div", { class: "sets" }, sets) : null,
    open ? [h("div", { class: "picker" },
      ex.kind === "dumbbell" ? dumbbellPicker(d) : null,
      ex.kind === "barbell" ? barbellPicker(d) : null,
      cardio ? cardioPicker(ex.kind, d) : repsPicker(d)),
    btn(logLabel, log, "primary wide logbtn")]
    : h("div", { class: "next" },
      h("div", { class: "what" }, h("small", {}, "Next"), describeSet(ex.kind, nextSet)),
      btn("Change", () => { openEntry = `${date}|${entry.exerciseId}`; render(); }, "small"),
      btn(logLabel, () => { openEntry = `${date}|${entry.exerciseId}`; log(); }, "small primary")));
}

// ---------- exercise picker sheet ----------
function closeSheet() { sheet?.remove(); sheet = null; }
function openSheet(...content) {
  closeSheet();
  sheet = h("div", { class: "sheet", onclick: (e) => e.target === sheet && closeSheet() },
    h("div", { class: "panel" }, ...content));
  document.body.append(sheet);
}

function openExercisePicker(onPick, title = "Add exercise") {
  const groups = GROUPS.map(([label, kinds]) => {
    const list = data.exercises.filter((x) => kinds.includes(x.kind) && !x.hidden);
    if (!list.length) return null;
    return [h("div", { class: "kind" }, label),
      h("div", { class: "grid g2" }, list.map((x) => btn(x.name, () => { closeSheet(); onPick(x.id); })))];
  });
  openSheet(h("h2", {}, title), groups,
    h("div", { class: "row", style: "margin-top:16px" },
      btn("+ New exercise", () => openNewExercise(onPick)), btn("Cancel", closeSheet, "ghost")));
}

function openNewExercise(onPick) {
  const input = h("input", { type: "text", placeholder: "Name, e.g. Hammer curls", maxlength: "40" });
  let kind = "dumbbell";
  const kinds = h("div", { class: "grid g2" });
  const drawKinds = () => kinds.replaceChildren(...Object.entries(KIND_LABEL).filter(([k]) => !isCardio(k))
    .map(([k, label]) => btn(label, () => { kind = k; drawKinds(); }, k === kind ? "on" : "")));
  drawKinds();
  const save = () => {
    const name = input.value.replace(/\s+/g, " ").trim();
    if (!name) return input.focus();
    let id = slug(name);
    while (data.exercises.some((x) => x.id === id)) id = `${slug(name)}-${Math.random().toString(36).slice(2, 5)}`;
    data.exercises.push({ id, name, kind });
    saveSetup();
    closeSheet();
    onPick(id);
  };
  openSheet(h("h2", {}, "New exercise"), input, h("div", { class: "kind" }, "Equipment"), kinds,
    h("div", { class: "row", style: "margin-top:16px" }, btn("Save", save, "primary"), btn("Cancel", closeSheet, "ghost")));
  input.focus();
}

// ---------- Routines view ----------
function renderRoutines() {
  const out = [h("p", { class: "muted" }, "A routine is a list of exercises you repeat. Start one from the Log tab and each exercise begins at the weight and reps you used last time.")];
  for (const r of data.routines) {
    const key = `rt|${r.id}`;
    out.push(h("section", { class: "card" },
      h("div", { class: "card-head" }, h("h3", {}, r.name),
        btn("Edit", () => editRoutine(r), "small"),
        btn(confirmKey === key ? "Delete?" : "✕", () => twoTap(key, () => {
          data.routines = data.routines.filter((x) => x !== r);
          saveSetup();
        }), "small ghost danger")),
      h("p", { class: "muted", style: "margin:8px 0 0" }, r.exerciseIds.map((id) => exById(id).name).join(", ") || "No exercises yet")));
  }
  out.push(btn("+ New routine", () => editRoutine(null), "primary wide"));

  const custom = data.exercises.filter((x) => !x.hidden);
  out.push(h("h2", {}, "Exercises"), h("p", { class: "muted" }, "Hide ones you don't use. History keeps them."));
  for (const x of custom) {
    const key = `hide|${x.id}`;
    out.push(h("div", { class: "list-item" }, h("span", {}, x.name), h("span", { class: "muted" }, KIND_LABEL[x.kind]),
      btn(confirmKey === key ? "Hide?" : "Hide", () => twoTap(key, () => { x.hidden = true; saveSetup(); }), "small ghost")));
  }
  const hidden = data.exercises.filter((x) => x.hidden);
  if (hidden.length) {
    out.push(h("div", { class: "kind" }, "Hidden"),
      h("div", { class: "row" }, hidden.map((x) => btn(`Show ${x.name}`, () => { delete x.hidden; saveSetup(); render(); }, "small"))));
  }
  out.push(h("div", { style: "margin-top:12px" }, btn("+ New exercise", () => openNewExercise(() => render()), "wide")));
  return out;
}

function editRoutine(existing) {
  const r = existing ? { ...existing, exerciseIds: [...existing.exerciseIds] } : { id: uid("r"), name: "", exerciseIds: [] };
  const input = h("input", { type: "text", placeholder: "Name, e.g. Push day", maxlength: "40", value: r.name });
  const list = h("div");
  const draw = () => {
    list.replaceChildren(...r.exerciseIds.map((id, i) => h("div", { class: "list-item" },
      h("span", {}, `${i + 1}. ${exById(id).name}`),
      btn("↑", () => { if (i) { [r.exerciseIds[i - 1], r.exerciseIds[i]] = [r.exerciseIds[i], r.exerciseIds[i - 1]]; draw(); } }, "small"),
      btn("↓", () => { if (i < r.exerciseIds.length - 1) { [r.exerciseIds[i + 1], r.exerciseIds[i]] = [r.exerciseIds[i], r.exerciseIds[i + 1]]; draw(); } }, "small"),
      btn("✕", () => { r.exerciseIds.splice(i, 1); draw(); }, "small ghost danger"))));
    if (!r.exerciseIds.length) list.append(h("p", { class: "muted" }, "Tap an exercise below to add it."));
  };
  draw();
  const choices = GROUPS.map(([label, kinds]) => {
    const xs = data.exercises.filter((x) => kinds.includes(x.kind) && !x.hidden);
    return xs.length ? [h("div", { class: "kind" }, label),
      h("div", { class: "grid g2" }, xs.map((x) => btn(x.name, () => { if (!r.exerciseIds.includes(x.id)) { r.exerciseIds.push(x.id); draw(); } }, "small")))] : null;
  });
  const save = () => {
    r.name = input.value.replace(/\s+/g, " ").trim();
    if (!r.name) return input.focus();
    if (existing) Object.assign(existing, r);
    else data.routines.push(r);
    saveSetup();
    closeSheet();
    render();
  };
  openSheet(h("h2", {}, existing ? "Edit routine" : "New routine"), input,
    h("div", { class: "kind" }, "In this order"), list, choices,
    h("div", { class: "row", style: "margin-top:16px" }, btn("Save", save, "primary"), btn("Cancel", closeSheet, "ghost")));
}

// ---------- History view ----------
let historyFilter = null; // exercise id

function renderHistory() {
  const sessions = sortedSessions().filter((s) => s.entries.some((e) => e.sets.length));
  if (!sessions.length) return [h("p", { class: "muted center" }, "No workouts logged yet.")];
  const used = [...new Set(sessions.flatMap((s) => s.entries.filter((e) => e.sets.length).map((e) => e.exerciseId)))];
  const out = [h("div", { class: "row" },
    btn("All", () => { historyFilter = null; render(); }, `small ${historyFilter ? "" : "on"}`),
    used.map((id) => btn(exById(id).name, () => { historyFilter = id; render(); }, `small ${historyFilter === id ? "on" : ""}`)))];

  if (historyFilter) {
    const ex = exById(historyFilter);
    const rows = sessions.map((s) => ({ s, e: s.entries.find((e) => e.exerciseId === historyFilter && e.sets.length) })).filter((x) => x.e);
    out.push(h("section", { class: "card" }, h("h3", { style: "margin:0 0 8px" }, ex.name),
      rows.map(({ s, e }) => {
        let summary;
        if (isCardio(ex.kind)) summary = e.sets.map((x) => describeSet(ex.kind, x)).join("; ");
        else if (ex.kind === "bodyweight") summary = `${e.sets.length} sets, ${e.sets.reduce((a, x) => a + x.reps, 0)} reps total`;
        else {
          const top = e.sets.reduce((a, x) => (x.weight > a.weight || (x.weight === a.weight && x.reps > a.reps) ? x : a));
          summary = `top ${fmt(top.weight)} lb × ${fmt(top.reps)}, ${e.sets.length} sets`;
        }
        return h("div", { class: "hist-line" }, h("b", {}, niceDate(s.date)), ` ${summary}`);
      })));
    return out;
  }

  for (const s of sessions) {
    const key = `del|${s.id}`;
    out.push(h("section", { class: "card" },
      h("div", { class: "card-head" }, h("h3", {}, niceDate(s.date)),
        btn("Open", () => { date = s.date; view = "today"; render(); }, "small"),
        btn(confirmKey === key ? "Delete?" : "✕", () => twoTap(key, () => {
          data.sessions = data.sessions.filter((x) => x !== s);
          pending.add(s.id);
          flush();
        }), "small ghost danger")),
      s.entries.filter((e) => e.sets.length).map((e) => {
        const ex = exById(e.exerciseId);
        return h("div", { class: "hist-line" }, h("b", {}, `${ex.name}: `), e.sets.map((x) => describeSet(ex.kind, x)).join(", "));
      })));
  }
  return out;
}

// ---------- render ----------
function render() {
  if (!passcode && main.querySelector(".lock")) return;
  for (const b of document.querySelectorAll("#tabs button")) b.classList.toggle("on", b.dataset.view === view);
  const parts = view === "routines" ? renderRoutines() : view === "history" ? renderHistory() : renderToday();
  main.replaceChildren(...parts.flat(Infinity).filter(Boolean));
  if (view === "today" && lastLogAt && date === today()) {
    main.append(h("div", { class: "rest", id: "rest" }));
    tickRest();
  }
}

function tickRest() {
  const el = document.getElementById("rest");
  if (!el) return;
  const s = Math.floor((Date.now() - lastLogAt) / 1000);
  el.textContent = s < 3600 ? `Rest: ${Math.floor(s / 60)}:${pad(s % 60)} since last set` : "";
}
setInterval(tickRest, 1000);

document.getElementById("tabs").addEventListener("click", (e) => {
  const v = e.target.closest("button")?.dataset.view;
  if (!v) return;
  view = v;
  if (v === "today") date = date || today();
  closeSheet();
  render();
  window.scrollTo(0, 0);
});

load();
