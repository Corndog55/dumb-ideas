// Workout Log: every exercise on one screen with what was done last; tap one to log it with buttons.
// Equipment matches Cory's home gym. Data lives on the server.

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
const GROUPS = [["Dumbbells", ["dumbbell"]], ["Barbell", ["barbell"]], ["Bodyweight", ["bodyweight"]], ["Cardio", ["treadmill", "rower"]]];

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
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "ex";

// ---------- state ----------
let data = { exercises: [], sessions: [] };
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
      await api("/api/setup", { method: "PUT", body: JSON.stringify({ exercises: data.exercises, routines: data.routines || [] }) });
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

// ---------- Log view: every exercise on one screen ----------
let openId = null; // exercise whose picker is showing
let confirmKey = null; // chip or button waiting for a second tap
function twoTap(key, action) {
  if (confirmKey === key) { confirmKey = null; action(); }
  else { confirmKey = key; setTimeout(() => { if (confirmKey === key) { confirmKey = null; render(); } }, 3000); }
  render();
}

function lastTimeBefore(exerciseId, d) {
  for (const s of sortedSessions()) {
    if (s.date >= d) continue;
    const e = s.entries.find((x) => x.exerciseId === exerciseId);
    if (e?.sets.length) return { date: s.date, sets: e.sets };
  }
  return null;
}

function summarize(kind, sets) {
  if (isCardio(kind)) return describeSet(kind, sets[sets.length - 1]);
  const n = sets.length > 1 ? `, ${sets.length} sets` : "";
  if (kind === "bodyweight") return `${fmt(Math.max(...sets.map((x) => x.reps)))} reps${n}`;
  const top = sets.reduce((a, x) => (x.weight > a.weight || (x.weight === a.weight && x.reps > a.reps) ? x : a));
  return `${fmt(top.weight)} lb × ${fmt(top.reps)}${n}`;
}

function renderToday() {
  const isToday = date === today();
  const session = sessionFor(date);
  const out = [
    h("div", { class: "datebar" },
      btn("‹", () => { date = shiftDate(date, -1); openId = null; render(); }),
      h("div", { class: "label" }, isToday ? "Today" : niceDate(date), h("small", {}, isToday ? niceDate(date) : h("a", { href: "#", onclick: (e) => { e.preventDefault(); date = today(); render(); } }, "Back to today"))),
      btn("›", () => { date = shiftDate(date, 1); openId = null; render(); }),
    ),
  ];
  for (const [label, kinds] of GROUPS) {
    const list = data.exercises.filter((x) => kinds.includes(x.kind) && !x.hidden);
    if (!list.length) continue;
    out.push(h("div", { class: "kind" }, label));
    for (const ex of list) out.push(exerciseCard(ex, session?.entries.find((e) => e.exerciseId === ex.id)));
  }
  out.push(h("div", { class: "row", style: "margin-top:16px" },
    btn("+ New exercise", () => openNewExercise((id) => { openId = id; render(); })),
    btn("Hide or show exercises", openManage, "ghost")));
  return out;
}

function exerciseCard(ex, entry) {
  const sets = entry?.sets || [];
  const cardio = isCardio(ex.kind);
  const open = openId === ex.id;
  const last = lastTimeBefore(ex.id, date);
  const d = draftFor(ex, sets);
  const toggle = () => { openId = open ? null : ex.id; render(); };

  const log = () => {
    const s = sessionFor(date) || (data.sessions.push({ id: sessionId(date), date, entries: [] }), sessionFor(date));
    let e = s.entries.find((x) => x.exerciseId === ex.id);
    if (!e) { e = { exerciseId: ex.id, sets: [] }; s.entries.push(e); }
    e.sets.push(cardio ? Object.fromEntries(CARDIO[ex.kind].map((f) => [f.key, d[f.key]]))
      : ex.kind === "bodyweight" ? { reps: d.reps } : { weight: d.weight, reps: d.reps });
    lastLogAt = Date.now();
    navigator.vibrate?.(25);
    saveSession(date);
    render();
  };

  const chips = sets.map((s, i) => {
    const key = `set|${ex.id}|${i}`;
    return h("span", { class: `chip ${confirmKey === key ? "confirm" : ""}`, onclick: (ev) => { ev.stopPropagation(); twoTap(key, () => {
      const sess = sessionFor(date);
      entry.sets.splice(i, 1);
      if (!entry.sets.length) sess.entries = sess.entries.filter((x) => x !== entry);
      if (!sess.entries.length) data.sessions = data.sessions.filter((x) => x !== sess);
      saveSession(date);
    }); } }, confirmKey === key ? "Tap to delete" : `${i + 1}. ${describeSet(ex.kind, s)}`);
  });

  const lastLine = last ? `Last (${niceDate(last.date)}): ${summarize(ex.kind, last.sets)}` : "Not done yet";
  return h("section", { class: `card ex ${open ? "open" : ""} ${sets.length ? "done" : ""}` },
    h("div", { class: "ex-head", onclick: toggle, role: "button", tabindex: "0" },
      h("div", { class: "ex-title" }, h("h3", {}, ex.name), h("div", { class: "last" }, lastLine)),
      sets.length ? h("span", { class: "badge" }, cardio ? "✓" : `${sets.length} ✓`) : null,
      h("span", { class: "chev" }, open ? "▴" : "▾")),
    sets.length ? h("div", { class: "sets" }, chips) : null,
    open ? [h("div", { class: "picker" },
      ex.kind === "dumbbell" ? dumbbellPicker(d) : null,
      ex.kind === "barbell" ? barbellPicker(d) : null,
      cardio ? cardioPicker(ex.kind, d) : repsPicker(d)),
    btn(cardio ? (sets.length ? "Log another" : "Log it") : `Log set ${sets.length + 1}`, log, "primary wide logbtn")] : null);
}

function draftFor(ex, sets) {
  const key = `${date}|${ex.id}`;
  if (!drafts[key]) {
    const prev = sets[sets.length - 1] || lastSetBefore(ex.id, date) || {};
    const d = { ...defaultsFor(ex), ...prev };
    if (ex.kind === "dumbbell") d.weight = snapDumbbell(d.weight);
    if (ex.kind === "barbell") d.weight = clamp(Math.round(d.weight / BARBELL.step) * BARBELL.step, BARBELL.bar, BARBELL.max);
    drafts[key] = d;
  }
  return drafts[key];
}

// Nearest weight the dumbbells can actually make.
function snapDumbbell(w) {
  let best = DUMBBELL.min;
  for (let b = DUMBBELL.min; b <= DUMBBELL.max; b += DUMBBELL.step)
    for (let a = 0; a <= DUMBBELL.addOns; a++) {
      const v = round(b + a * DUMBBELL.addOn);
      if (Math.abs(v - w) < Math.abs(best - w)) best = v;
    }
  return best;
}

// ---------- sheets ----------
function closeSheet() { sheet?.remove(); sheet = null; }
function openSheet(...content) {
  closeSheet();
  sheet = h("div", { class: "sheet", onclick: (e) => e.target === sheet && closeSheet() },
    h("div", { class: "panel" }, ...content));
  document.body.append(sheet);
}

function openManage() {
  const body = h("div");
  const draw = () => body.replaceChildren(...data.exercises.map((x) => h("div", { class: "list-item" },
    h("span", {}, x.name), h("span", { class: "muted" }, KIND_LABEL[x.kind]),
    btn(x.hidden ? "Show" : "Hide", () => { if (x.hidden) delete x.hidden; else x.hidden = true; saveSetup(); draw(); render(); }, `small ${x.hidden ? "" : "ghost"}`))));
  draw();
  openSheet(h("h2", {}, "Hide or show exercises"), h("p", { class: "muted" }, "Hidden exercises keep their history."), body,
    h("div", { style: "margin-top:16px" }, btn("Done", closeSheet, "primary wide")));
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
  const parts = view === "history" ? renderHistory() : renderToday();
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
