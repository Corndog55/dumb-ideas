// Almost You front end. The avatar is a plain object of choices (see avatar.js); its code is a short string.
//
// Handing an avatar to another site (the other side is shared/avatar-link/):
//   in:   /?return=<page on a sibling site>&state=<anything>&a=<code to start from>
//   out:  that page, with avatar=<code> and avatar_state=<the same state> added to its query
import { FIELDS, encode, decode, render, random, allowed, optionAllowed, typeOf } from "./avatar.js";
import { KINDS } from "./parts-kinds.js";

const $ = (id) => document.getElementById(id);
const face = $("face"), panel = $("panel"), tabsEl = $("tabs"), sheet = $("sheet"), toastEl = $("toast");
const SITES = { tasting: "Blind Tasting", knowme: "How Well Do You Know Me?", fridge: "Fridge Worthy" };

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "html") el.innerHTML = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat().filter((x) => x != null));
  return el;
}
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (toastEl.hidden = true), 2400);
}
// Private windows can refuse storage; the page still works without it.
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};

// ---------- where to send the avatar ----------

const query = new URLSearchParams(location.search);
function parseReturn() {
  let u;
  try { u = new URL(query.get("return")); } catch { return null; }
  const local = location.hostname === "localhost";
  const family = location.hostname.split(".").slice(1).join(".");
  // Only our own sites: same parent domain over https (or localhost while developing).
  const ok = local ? u.hostname === "localhost" : u.protocol === "https:" && !u.port && family.includes(".") && u.hostname.endsWith(`.${family}`);
  if (!ok || u.origin === location.origin || u.username) return null;
  const slug = u.hostname.split(".")[0];
  return { url: u, name: SITES[slug] || u.hostname };
}
const back = parseReturn();

// ---------- state ----------

const TABS = [
  { n: "Who", parts: [["kind", "Pick a type"], ["skin", "Skin"], ["fur", "Color"], ["head", "Head shape"], ["ears", "Ears"]] },
  { n: "Hair", parts: [["hairC", "Hair color"], ["hair", "Hairstyle"], ["beardC", "Facial hair color"], ["beard", "Facial hair"]] },
  { n: "Eyes", parts: [["eyeC", "Eye color"], ["eyes", "Eyes"], ["brow", "Eyebrows"]] },
  { n: "Face", parts: [["mouth", "Mouth"], ["lip", "Lipstick"], ["nose", "Nose"], ["cheeks", "Cheeks"], ["mark", "Marks and paint"], ["trimC", "Accent color"]] },
  { n: "Hats", parts: [["hatC", "Hat color"], ["hat", "Hat"], ["trimC", "Accent color"]] },
  { n: "Glasses", parts: [["glassC", "Glasses color"], ["glasses", "Glasses"], ["trimC", "Accent color"]] },
  { n: "Clothes", parts: [["topC", "Clothes color"], ["trimC", "Accent color"], ["top", "Clothes"]] },
  { n: "Extras", parts: [["trimC", "Accent color"], ["extra", "Something extra"], ["earring", "Earrings"]] },
  { n: "Backdrop", parts: [["bg", "Backdrop color"], ["pattern", "Pattern"]] },
];
const isColor = (f) => FIELDS[f].every((x) => x === null || typeof x === "string");
// What each thumbnail zooms in on, and what to take off so the part can be seen.
const VIEW = {
  head: ["60 60 280 280", { hair: 0, hat: 0, beard: 0, glasses: 0 }], ears: ["50 80 240 240", { hair: 0, hat: 0 }],
  hair: ["30 0 350 350", { hat: 0, glasses: 0 }], beard: ["80 160 240 240", {}],
  eyes: ["105 112 190 190", { glasses: 0 }], brow: ["105 90 190 190", { glasses: 0, hat: 0 }],
  mouth: ["120 190 160 160", { beard: 0, extra: 0 }], nose: ["115 150 170 170", { glasses: 0 }], cheeks: ["90 130 220 220", { beard: 0 }], mark: ["80 90 240 240", { glasses: 0, hat: 0, hair: 0 }],
  hat: ["10 -10 380 380", {}], glasses: ["80 90 240 240", {}], top: ["40 140 320 260", { beard: 0, extra: 0 }], earring: ["50 130 200 200", { hat: 0, hair: 0 }],
};
const FIRST_BY_TYPE = { hair: 0, beard: 0, nose: 11, brow: 11 }; // a fresh animal or food starts clean

const shared = decode(location.hash.slice(1));
let cur = decode(query.get("a")) || shared || decode(store.get("last", "")) || random();
let past = [], future = [], tab = 0;

function change(next) {
  if (encode(next) === encode(cur)) return;
  past.push(cur);
  if (past.length > 100) past.shift();
  future = [];
  show(next);
}
function show(next) {
  const relayout = next.kind !== cur.kind;
  cur = next;
  drawFace(true);
  if (relayout) drawTabs();
  relayout ? drawPanel(true) : refresh();
}
function pickOption(field, i) {
  const next = { ...cur, [field]: i };
  if (field === "kind" && typeOf(next) !== typeOf(cur)) {
    if (typeOf(cur) === "person") Object.assign(next, FIRST_BY_TYPE);
    else if (typeOf(next) === "person") Object.assign(next, { nose: 0, brow: 0, ...(cur.hair ? {} : { hair: random(null, null, "person").hair }) });
  }
  change(next);
}

// ---------- drawing ----------

function drawFace(pop) {
  face.innerHTML = render(cur);
  document.documentElement.style.setProperty("--stage", FIELDS.bg[cur.bg]);
  document.querySelector("meta[name=theme-color]").content = FIELDS.bg[cur.bg];
  // Dark backdrops need light words on them.
  const dark = [12, 13, 14, 15].includes(cur.bg);
  document.querySelector("h1").style.color = $("cancel").style.color = face.style.borderColor = dark ? "#fff" : "";
  $("undo").disabled = !past.length;
  $("redo").disabled = !future.length;
  store.set("last", encode(cur));
  if (pop) {
    face.classList.remove("pop");
    void face.offsetWidth;
    face.classList.add("pop");
  }
}

const partsOf = (t) => TABS[t].parts.filter(([f]) => allowed(cur, f));

// A tab with nothing but the accent color isn't worth showing (clothes, for a taco).
const usable = (t) => partsOf(t).some(([f]) => f !== "trimC");

function drawTabs() {
  if (!usable(tab)) tab = 0;
  tabsEl.replaceChildren(...TABS.map((t, i) => h("button", {
    role: "tab", "aria-selected": String(i === tab), "aria-controls": "panel", tabindex: i === tab ? 0 : -1, hidden: !usable(i),
    onclick: () => selectTab(i),
  }, t.n)));
}
function selectTab(i, focus) {
  tab = i;
  drawTabs();
  drawPanel();
  const b = tabsEl.children[i];
  b.scrollIntoView({ block: "nearest", inline: "center" });
  if (focus) b.focus();
}
tabsEl.addEventListener("keydown", (e) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  let i = tab;
  do i = (i + step + TABS.length) % TABS.length; while (tabsEl.children[i].hidden);
  selectTab(i, true);
});

function thumb(field, i) {
  if (field === "pattern") return render({ ...cur, pattern: i });
  if (field === "kind") {
    const same = KINDS[i].type === typeOf(cur);
    return render({ ...cur, kind: i, fur: 0, ...(same ? {} : { ...FIRST_BY_TYPE, ...(KINDS[i].type === "person" ? { nose: 0, brow: 0, hair: 3 } : {}) }), hat: 0, extra: 0, glasses: 0, mark: 0, beard: 0 }, { bare: true });
  }
  if (field === "extra") return render({ ...cur, extra: i }, { bare: true });
  let [view, off] = VIEW[field];
  const k = KINDS[cur.kind];
  if (k.eyes && ["eyes", "brow", "glasses"].includes(field)) { // the frog's eyes are up high
    const [x, y, w, z] = view.split(" ").map(Number);
    view = [x + k.eyes[0], y + k.eyes[1], w, z].join(" ");
  }
  return render({ ...cur, ...off, [field]: i }, { view, bare: true });
}

let live = []; // [button, field, index, picture holder] for everything in the open tab
function option(field, i) {
  const pic = h("i");
  const b = h("button", { class: "opt", onclick: () => pickOption(field, i) }, pic, FIELDS[field][i].n);
  live.push([b, field, i, pic]);
  return b;
}
function swatch(field, i) {
  const v = FIELDS[field][i];
  const label = v ? `Color ${i + 1}` : field === "lip" ? "No lipstick" : "Natural color";
  const b = h("button", { "aria-label": label, title: label, style: `--c:${v || "#fff"}`, onclick: () => pickOption(field, i) }, h("span", {}, v ? "" : field === "lip" ? "None" : "Auto"));
  live.push([b, field, i, null]);
  return b;
}
function section(field, title) {
  const all = FIELDS[field].map((_, i) => i).filter((i) => optionAllowed(cur, field, i));
  if (isColor(field)) return [h("h2", {}, title), h("div", { class: "swatches", role: "group", "aria-label": title }, all.map((i) => swatch(field, i)))];
  if (field === "kind") {
    const type = typeOf(cur);
    const seg = h("div", { class: "seg", role: "group", "aria-label": "Kind of character" }, [["person", "Person"], ["animal", "Animal"], ["food", "Food"]].map(([t, name]) =>
      h("button", { "aria-pressed": String(t === type), onclick: () => t !== type && pickOption("kind", random(null, null, t).kind) }, name)));
    if (type === "person") return [h("h2", {}, title), seg];
    return [h("h2", {}, title), seg, h("div", { class: "grid", role: "group", "aria-label": title }, all.filter((i) => KINDS[i].type === type).map((i) => option(field, i)))];
  }
  return [h("h2", {}, title), h("div", { class: "grid", role: "group", "aria-label": title }, all.map((i) => option(field, i)))];
}
function drawPanel(keepScroll) {
  const top = panel.scrollTop;
  live = [];
  const parts = partsOf(tab);
  const kids = parts.flatMap(([f, title]) => section(f, title));
  const name = TABS[tab].n.toLowerCase();
  kids[0].append(h("button", { class: "mix", onclick: mixTab }, tab === 0 ? "Surprise me" : `Shuffle ${name}`));
  panel.replaceChildren(...kids);
  panel.scrollTop = keepScroll ? top : 0;
  refresh();
  // On phones each color row scrolls sideways; start with the chosen one in sight.
  for (const row of panel.querySelectorAll(".swatches")) {
    const on = row.querySelector("[aria-pressed=true]");
    if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - row.clientWidth / 2 + 22;
  }
}
function mixTab() {
  if (tab === 0) return change(random(cur, ["kind", "skin", "fur", "head", "ears", "hair", "hairC", "nose", "brow"]));
  const fields = partsOf(tab).map(([f]) => f);
  let next = cur;
  for (let i = 0; i < 6 && encode(next) === encode(cur); i++) {
    next = random(cur, fields);
    // The point of shuffling a tab is to get one of its parts, so don't land on "None".
    for (const f of ["hat", "glasses", "extra"]) if (fields.includes(f) && !next[f]) next[f] = 1 + Math.floor(Math.random() * (FIELDS[f].length - 1));
    for (const f of ["beard", "mark"]) if (!optionAllowed(next, f, next[f])) next[f] = 0;
  }
  change(next);
}
function refresh() {
  const tile = FIELDS.bg[cur.bg];
  panel.style.setProperty("--tile", `color-mix(in srgb, ${tile}, #fff 62%)`);
  for (const [b, field, i, pic] of live) {
    b.setAttribute("aria-pressed", String(cur[field] === i));
    if (pic) pic.innerHTML = thumb(field, i);
  }
}

// ---------- keeping, sharing, handing back ----------

const kept = () => store.get("kept", []).filter((c) => decode(c));
function keep(code) {
  return store.set("kept", [code, ...kept().filter((c) => c !== code)].slice(0, 30));
}

async function toPng(size) {
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([render(cur, { size })], { type: "image/svg+xml" }));
  try {
    await img.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
    canvas.getContext("2d").drawImage(img, 0, 0, size, size);
    return await new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no picture"))), "image/png"));
  } finally {
    URL.revokeObjectURL(img.src);
  }
}

function openSheet(...kids) {
  sheet.replaceChildren(...kids, h("div", { class: "stack", style: "margin-top:8px" }, h("button", { class: "second", onclick: () => sheet.close() }, "Close")));
  if (!sheet.open) sheet.showModal();
}
sheet.addEventListener("click", (e) => e.target === sheet && sheet.close());

function openSave() {
  const code = encode(cur);
  const saved = keep(code);
  // Made ahead of time: phones only allow the share menu right after a tap.
  const ready = toPng(1024).catch(() => null);
  const touch = matchMedia("(pointer: coarse)").matches;
  let png = null;
  ready.then((b) => (png = b));
  openSheet(
    h("div", { class: "big", html: render(cur) }),
    h("h2", {}, "Looking good"),
    h("p", {}, saved ? "Saved to My avatars on this device." : "This browser won't let us save it here, so download it or copy the link."),
    h("div", { class: "stack" },
      h("button", { class: "primary", onclick: async () => {
        const blob = png || (await ready);
        if (!blob) return toast("Couldn't make the picture. Try again.");
        const file = new File([blob], "avatar.png", { type: "image/png" });
        if (touch && navigator.canShare?.({ files: [file] })) {
          try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; }
        }
        const a = h("a", { href: URL.createObjectURL(blob), download: "avatar.png" });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
        toast("Picture downloaded");
      } }, "Get the picture"),
      h("button", { class: "second", onclick: async () => {
        const link = `${location.origin}/#${code}`;
        try { await navigator.clipboard.writeText(link); toast("Link copied"); } catch { toast(link); }
      } }, "Copy a link to it"),
    ),
  );
}

function openMine() {
  const list = kept();
  openSheet(
    h("h2", {}, "My avatars"),
    h("p", {}, list.length ? "Kept on this device. Tap one to keep working on it." : "Nothing here yet. Finish an avatar and it lands here."),
    h("div", { class: "kept" }, list.map((code, i) => h("div", {},
      h("button", { class: "load", "aria-label": `Open avatar ${i + 1}`, html: render(decode(code)), onclick: () => { sheet.close(); change(decode(code)); } }),
      h("button", { class: "drop", "aria-label": `Remove avatar ${i + 1}`, onclick: () => { store.set("kept", kept().filter((c) => c !== code)); openMine(); } }, "Remove")))),
  );
}

function handBack() {
  const code = encode(cur);
  keep(code);
  const u = new URL(back.url);
  u.searchParams.set("avatar", code);
  u.searchParams.set("avatar_state", query.get("state") || "");
  location.assign(u);
}

// ---------- start ----------

$("undo").onclick = () => { if (past.length) { future.push(cur); show(past.pop()); } };
$("redo").onclick = () => { if (future.length) { past.push(cur); show(future.pop()); } };
$("shuffle").onclick = () => change(random());
$("mine").onclick = openMine;
$("done").textContent = back ? `Use this in ${back.name}` : "Save this one";
$("done").onclick = back ? handBack : openSave;
if (back) {
  $("cancel").hidden = false;
  $("cancel").href = back.url.href;
  $("cancel").textContent = "← Go back without changing";
}
document.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z" || sheet.open) return;
  e.preventDefault();
  (e.shiftKey ? $("redo") : $("undo")).click();
});
window.addEventListener("hashchange", () => { const a = decode(location.hash.slice(1)); if (a) change(a); });
// Clear a shared code from the address, so a reload keeps the changes made since.
if (shared) history.replaceState(null, "", location.pathname + location.search);

drawFace();
drawTabs();
drawPanel();
