// Workout Log: every exercise is a card holding the weight, reps, or time Cory is currently at.
// Pick the cards done today and save the workout. Buttons only, no typing numbers.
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
  ],
  rower: [
    { key: "minutes", label: "Time", unit: "min", small: 1, big: 5, max: 300, start: 15 },
    { key: "distance", label: "Distance", unit: "m", small: 100, big: 500, max: 50000, start: 2000 },
  ],
};
const isCardio = (kind) => kind in CARDIO;
// Cardio tracks one number: minutes or distance. Old entries may hold both.
const cardioField = (kind, c) => CARDIO[kind].find((f) => f.key === (c.mode === "distance" ? "distance" : "minutes"));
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
const niceDate = (s) => parseIso(s).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
const round = (n) => Math.round(n * 100) / 100;
const fmt = (n) => String(round(n));
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "ex";

// ---------- state ----------
let data = { exercises: [], sessions: [] };
let view = "today";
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

function lastDone(exerciseId) {
  for (const s of sortedSessions()) {
    const e = s.entries.find((x) => x.exerciseId === exerciseId);
    if (e?.sets.length) return { date: s.date, sets: e.sets };
  }
  return null;
}

function defaultsFor(ex) {
  if (ex.kind === "dumbbell") return { weight: 20, reps: 10, sets: 3 };
  if (ex.kind === "barbell") return { weight: 65, reps: 8, sets: 3 };
  if (ex.kind === "bodyweight") return { reps: 10, sets: 3 };
  return { mode: "minutes", ...Object.fromEntries(CARDIO[ex.kind].map((f) => [f.key, f.start])) };
}

// The values Cory is currently at for an exercise. Stored on the exercise; the first time,
// taken from the last workout that included it.
function currentFor(ex) {
  if (!ex.current) {
    const last = lastDone(ex.id);
    const c = { ...defaultsFor(ex) };
    if (last) {
      const top = last.sets.reduce((a, x) => ((x.weight || 0) >= (a.weight || 0) ? x : a));
      Object.assign(c, top);
      if (!isCardio(ex.kind)) c.sets = last.sets.length;
      else if (top.minutes == null && top.distance != null) c.mode = "distance";
    }
    for (const k of Object.keys(c)) if (!(k in defaultsFor(ex))) delete c[k];
    if (ex.kind === "dumbbell") c.weight = snapDumbbell(c.weight);
    if (ex.kind === "barbell") c.weight = clamp(Math.round(c.weight / BARBELL.step) * BARBELL.step, BARBELL.bar, BARBELL.max);
    ex.current = c;
  }
  return ex.current;
}

function describeCurrent(ex, c) {
  if (isCardio(ex.kind)) { const f = cardioField(ex.kind, c); return `${fmt(c[f.key])} ${f.unit}`; }
  const reps = `${fmt(c.sets)} × ${fmt(c.reps)} reps`;
  if (ex.kind === "bodyweight") return reps;
  return `${fmt(c.weight)} lb · ${reps}`;
}

let saveTimer = null;
function changed() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveSetup, 800);
  render();
}

// ---------- selection (kept on this device until saved) ----------
let selected = new Set();
try {
  const s = JSON.parse(localStorage.getItem("workout-selected") || "null");
  if (s?.date === today()) selected = new Set(s.ids);
} catch {}
function keepSelection() {
  try { localStorage.setItem("workout-selected", JSON.stringify({ date: today(), ids: [...selected] })); } catch {}
}

// ---------- home: every exercise as a card ----------
let editId = null; // card showing its buttons
let toast = "";

function renderHome() {
  const out = [h("p", { class: "muted hint" }, "Tap the exercises you did, then Save workout. Tap Edit to change where you're at.")];
  if (toast) out.push(h("div", { class: "toast" }, toast));
  for (const [label, kinds] of GROUPS) {
    const list = data.exercises.filter((x) => kinds.includes(x.kind) && !x.hidden);
    if (!list.length) continue;
    out.push(h("div", { class: "kind" }, label));
    for (const ex of list) out.push(exerciseCard(ex));
  }
  out.push(h("div", { class: "row", style: "margin-top:16px" },
    btn("+ New exercise", () => openNewExercise((id) => { editId = id; render(); })),
    btn("Hide or show exercises", openManage, "ghost")));
  const n = selected.size;
  out.push(h("div", { class: "savebar" },
    h("button", { class: "btn primary wide", type: "button", disabled: n ? null : true, onclick: saveWorkout },
      n ? `Save workout (${n} exercise${n > 1 ? "s" : ""})` : "Pick what you did today")));
  return out;
}

function exerciseCard(ex) {
  const c = currentFor(ex);
  const on = selected.has(ex.id);
  const editing = editId === ex.id;
  const last = lastDone(ex.id);
  const toggle = () => {
    if (on) selected.delete(ex.id); else selected.add(ex.id);
    toast = "";
    keepSelection();
    navigator.vibrate?.(15);
    render();
  };
  return h("section", { class: `card ex ${on ? "picked" : ""} ${editing ? "open" : ""}` },
    h("div", { class: "ex-head" },
      h("div", { class: "pick", onclick: toggle, role: "checkbox", "aria-checked": on ? "true" : "false", tabindex: "0" },
        h("span", { class: "tick" }, on ? "✓" : ""),
        h("div", { class: "ex-title" },
          h("h3", {}, ex.name),
          h("div", { class: "cur" }, describeCurrent(ex, c)),
          h("div", { class: "last" }, last ? `Last done ${niceDate(last.date)}` : "Not done yet"))),
      btn(editing ? "Done" : "Edit", () => { editId = editing ? null : ex.id; render(); }, `small ${editing ? "primary" : ""}`)),
    editing ? h("div", { class: "picker" },
      ex.kind === "dumbbell" ? dumbbellPicker(c) : null,
      ex.kind === "barbell" ? barbellPicker(c) : null,
      isCardio(ex.kind) ? cardioPicker(ex.kind, c) : [repsPicker(c), setsPicker(c)],
      h("div", { style: "margin-top:12px" }, btn("✎ Rename", () => openRename(ex), "small ghost"))) : null);
}

function openRename(ex) {
  const input = h("input", { type: "text", maxlength: "40", value: ex.name });
  const save = () => {
    const name = input.value.replace(/\s+/g, " ").trim();
    if (!name) return input.focus();
    ex.name = name; // history is linked by id, so it follows the new name
    saveSetup();
    closeSheet();
    render();
  };
  input.addEventListener("keydown", (e) => e.key === "Enter" && save());
  openSheet(h("h2", {}, "Rename exercise"), input,
    h("div", { class: "row", style: "margin-top:16px" }, btn("Save", save, "primary"), btn("Cancel", closeSheet, "ghost")));
  input.focus();
  input.select();
}

function setsPicker(c) {
  const set = (n) => { c.sets = clamp(Math.round(n), 1, 20); changed(); };
  return h("div", {}, h("div", { class: "lbl" }, h("span", {}, "Sets")),
    h("div", { class: "grid g5" }, [1, 2, 3, 4, 5].map((n) => btn(String(n), () => set(n), `small ${n === c.sets ? "on" : ""}`))));
}

function saveWorkout() {
  if (!selected.size) return;
  const d = today();
  let s = sessionFor(d);
  if (!s) { s = { id: sessionId(d), date: d, entries: [] }; data.sessions.push(s); }
  for (const id of selected) {
    const ex = exById(id);
    const c = currentFor(ex);
    const one = isCardio(ex.kind) ? { [cardioField(ex.kind, c).key]: c[cardioField(ex.kind, c).key] }
      : ex.kind === "bodyweight" ? { reps: c.reps } : { weight: c.weight, reps: c.reps };
    const sets = isCardio(ex.kind) ? [one] : Array.from({ length: c.sets || 1 }, () => ({ ...one }));
    const e = s.entries.find((x) => x.exerciseId === id);
    if (e) e.sets = sets; else s.entries.push({ exerciseId: id, sets });
  }
  toast = `Saved ${selected.size} exercise${selected.size > 1 ? "s" : ""} for ${niceDate(d)}. 💪`;
  selected.clear();
  keepSelection();
  editId = null;
  saveSetup();
  saveSession(d);
  render();
  window.scrollTo(0, 0);
}

let confirmKey = null; // button waiting for a second tap
function twoTap(key, action) {
  if (confirmKey === key) { confirmKey = null; action(); }
  else { confirmKey = key; setTimeout(() => { if (confirmKey === key) { confirmKey = null; render(); } }, 3000); }
  render();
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
  const setW = (b, a) => { d.weight = round(b + a * DUMBBELL.addOn); changed(); };
  return h("div", {},
    h("div", { class: "lbl" }, h("span", {}, "Weight per dumbbell"), h("span", {}, h("b", {}, `${fmt(d.weight)} lb`))),
    h("div", { class: "grid g4" }, bases.map((w) => btn(String(w), () => setW(w, addOns), w === base ? "on" : ""))),
    h("div", { class: "lbl" }, h("span", {}, "Magnetic add-ons (1.25 lb each)")),
    h("div", { class: "grid g5" }, Array.from({ length: DUMBBELL.addOns + 1 }, (_, a) =>
      btn(a ? `+${fmt(a * DUMBBELL.addOn)}` : "None", () => setW(base, a), a === addOns ? "on" : ""))));
}

function barbellPicker(d) {
  const set = (w) => { d.weight = clamp(round(w), BARBELL.bar, BARBELL.max); changed(); };
  const side = round((d.weight - BARBELL.bar) / 2);
  return h("div", {},
    stepper("Total weight (bar included)", d.weight, "lb", BARBELL.step, 25, set, `${fmt(side)} lb per side`),
    h("div", { class: "row", style: "margin-top:6px" },
      [BARBELL.bar, 45, 65, 95, 135, 185, 225].map((w) => btn(w === BARBELL.bar ? "Empty bar" : String(w), () => set(w), `small ${w === d.weight ? "on" : ""}`))));
}

function repsPicker(d) {
  const set = (r) => { d.reps = clamp(Math.round(r), 1, 100); changed(); };
  return h("div", {},
    stepper("Reps", d.reps, "reps", 1, 5, set),
    h("div", { class: "grid g5", style: "margin-top:6px" }, REP_QUICK.map((r) => btn(String(r), () => set(r), `small ${r === d.reps ? "on" : ""}`))));
}

function cardioPicker(kind, d) {
  const f = cardioField(kind, d);
  return [
    h("div", { class: "lbl" }, h("span", {}, "Track by")),
    h("div", { class: "grid g2" }, CARDIO[kind].map((x) =>
      btn(x.key === "minutes" ? "Minutes" : `Distance (${x.unit})`, () => { d.mode = x.key; changed(); }, `small ${x === f ? "on" : ""}`))),
    stepper(f.label, d[f.key], f.unit, f.small, f.big, (v) => { d[f.key] = clamp(round(v), 0, f.max); changed(); }),
  ];
}

function describeSet(kind, s) {
  if (isCardio(kind)) {
    return CARDIO[kind].filter((f) => s[f.key] != null)
      .map((f) => `${fmt(s[f.key])} ${f.unit}`).join(" · ");
  }
  if (kind === "bodyweight") return `${fmt(s.reps)} reps`;
  return `${fmt(s.weight)} × ${fmt(s.reps)}`;
}
// ---------- managing exercises ----------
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
  const parts = view === "history" ? renderHistory() : renderHome();
  main.replaceChildren(...parts.flat(Infinity).filter(Boolean));
}

document.getElementById("tabs").addEventListener("click", (e) => {
  const v = e.target.closest("button")?.dataset.view;
  if (!v) return;
  view = v;
  toast = "";
  closeSheet();
  render();
  window.scrollTo(0, 0);
});

load();
