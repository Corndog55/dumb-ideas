// Small pieces shared by every screen.
const toastEl = document.getElementById("toast");

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  for (const k of kids.flat(3)) if (k != null && k !== false) el.append(k instanceof Node ? k : String(k));
  return el;
}

export const fill = (el, ...kids) => el.replaceChildren(...kids.flat(3).filter((k) => k != null && k !== false));

export async function api(path, body, method = body ? "POST" : "GET") {
  const res = await fetch(path, { method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(out.error || "Something went wrong"), { status: res.status });
  return out;
}

export function toast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (toastEl.hidden = true), 2600);
}

// Runs an action from a button, showing errors in place instead of losing them.
export function act(fn) {
  return async (e) => {
    const btn = e?.currentTarget;
    if (btn) btn.disabled = true;
    try {
      await fn(e);
    } catch (err) {
      toast(err.message);
    } finally {
      if (btn?.isConnected) btn.disabled = false;
    }
  };
}

// A button that needs a second tap, for things that can't be undone.
export function sureBtn(label, sure, fn) {
  const btn = h("button", { class: "btn wide danger" }, label);
  btn.addEventListener("click", act(async () => {
    if (btn.dataset.sure) return fn();
    btn.dataset.sure = "1";
    btn.textContent = sure;
  }));
  return btn;
}

// An avatar image; the address changes whenever the avatar does.
export const av = (p, size = 32) => h("img", { class: "avatar", src: p.avatar, alt: "", width: size, height: size });

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// Fridge letters. "_" becomes an empty spot. Each word stays on one line.
export function magnets(text, cls = "") {
  let i = 0;
  return h("div", { class: `magnets ${cls}`, role: "img", "aria-label": text.replaceAll("_", "blank ") }, text.split(" ").map((w) =>
    h("span", { class: "mword" }, [...w].map((ch) => h("span", { class: ch === "_" ? "spot" : `m m${i++ % 4}` }, ch === "_" ? "" : ch)))));
}

// A sheet of paper held up by a magnet.
export const sheetOfPaper = (inner, cls = "") => h("div", { class: `paper ${cls}` }, h("span", { class: "holder" }), inner);

// A countdown in seconds. Every clock on the page is kept current by one timer.
export const clock = (cls = "") => h("span", { class: `clock ${cls}`, "aria-label": "Seconds left" });
export function setClock(el, ms) {
  el.dataset.ends = String(performance.now() + ms);
  tickClock(el);
}
function tickClock(el) {
  const s = Math.max(0, Math.ceil((el.dataset.ends - performance.now()) / 1000));
  if (el.textContent !== String(s)) {
    el.textContent = s;
    el.classList.toggle("low", s <= 10);
  }
  return s;
}
setInterval(() => document.querySelectorAll("[data-ends]").forEach(tickClock), 200);

// A bar that shrinks to nothing as time runs out.
export const timeBar = (ms, of) => h("span", { class: "timebar" }, h("span", { style: `animation-duration:${of}ms;animation-delay:${ms - of}ms` }));

// Highest score first; ties share a place.
export function ranked(people) {
  const s = [...people].sort((a, b) => b.score - a.score);
  return s.map((p) => ({ ...p, place: s.findIndex((x) => x.score === p.score) + 1 }));
}

export function winnerText(people) {
  const top = ranked(people).filter((p) => p.place === 1);
  if (!top.length || !top[0].score) return "Nobody scored. Impressive.";
  return top.length === 1 ? `${top[0].name} wins!` : `${top.map((p) => p.name).join(" and ")} tie!`;
}

export function revealText(g) {
  return g.winner ? `${g.winner.name} got it! +${g.points}` : "Nobody got it";
}

let wakeLock = null;
export async function keepAwake() {
  try {
    if (wakeLock || !navigator.wakeLock || document.hidden) return;
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => (wakeLock = null));
  } catch { /* not allowed; the screen may dim */ }
}

// ---------- pop-up sheet ----------

export function showSheet(...kids) {
  closeSheet();
  const el = h("div", { class: "sheet", id: "sheet", onclick: (e) => e.target === el && closeSheet() },
    h("div", { class: "panel", role: "dialog", "aria-modal": "true" }, ...kids));
  document.body.append(el);
}
export function closeSheet() {
  document.getElementById("sheet")?.remove();
}
document.addEventListener("keydown", (e) => e.key === "Escape" && closeSheet());
