// The sheet of paper. Draws strokes as they arrive and turns a finger or mouse into strokes.
// Coordinates run 0 to 1000 across and down on every screen. See server.js for the stroke format.

export const COLORS = ["#ffffff", "#22252b", "#8b919c", "#d7352b", "#f08a24", "#f5c518", "#3a9a48", "#1f66c1", "#6fc3ee", "#7d4bb5", "#f08bb4", "#8a5a34"];
const WIDTHS = [9, 22, 60];
const last = (list) => list[list.length - 1];

function pen(ctx, s, k) {
  ctx.strokeStyle = ctx.fillStyle = COLORS[s.c];
  ctx.lineWidth = WIDTHS[s.w] * k;
  ctx.lineCap = ctx.lineJoin = "round";
}

// Draws a stroke from point number `from` on. Curves run through the midpoints, so fast lines stay round.
function drawStroke(ctx, s, k, from = 0) {
  const p = s.p;
  const n = p.length / 2;
  const x = (i) => p[i * 2] * k;
  const y = (i) => p[i * 2 + 1] * k;
  pen(ctx, s, k);
  if (from === 0) {
    ctx.beginPath();
    ctx.arc(x(0), y(0), ctx.lineWidth / 2, 0, 7);
    ctx.fill();
  }
  if (n < 2) return;
  ctx.beginPath();
  const a = Math.max(1, from);
  if (a === 1) ctx.moveTo(x(0), y(0));
  else ctx.moveTo((x(a - 2) + x(a - 1)) / 2, (y(a - 2) + y(a - 1)) / 2);
  for (let i = a; i < n; i++) ctx.quadraticCurveTo(x(i - 1), y(i - 1), (x(i - 1) + x(i)) / 2, (y(i - 1) + y(i)) / 2);
  ctx.lineTo(x(n - 1), y(n - 1));
  ctx.stroke();
}

// TVs often run browsers that are years old, so the TV screen sticks to older JavaScript: findLastIndex
// here once left the paper blank after an undo.
export function paint(ctx, size, ink) {
  ctx.fillStyle = COLORS[0];
  ctx.fillRect(0, 0, size, size);
  let from = ink.length;
  while (from > 0 && !ink[from - 1].x) from--; // back to the last "clear"
  for (const s of ink.slice(from)) drawStroke(ctx, s, size / 1000);
}

// A still picture of a finished drawing.
export function picture(ink, size = 360) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d"), size, ink);
  return c;
}

export class Board {
  constructor() {
    this.ink = [];
    this.canvas = document.createElement("canvas");
    this.canvas.className = "board";
    this.ctx = this.canvas.getContext("2d");
    this.pen = null; // { c, w } while this person may draw
    this.send = null; // gets each drawing message
    this.full = null; // called when the page can't take more
    this.waiting = []; // points not sent yet
    new ResizeObserver(() => this.fit()).observe(this.canvas);
    this.listen();
  }

  fit() {
    const size = Math.round(this.canvas.clientWidth * Math.min(devicePixelRatio || 1, 2.5));
    if (!size || size === this.canvas.width) return;
    this.canvas.width = this.canvas.height = size;
    this.redraw();
  }

  redraw() { paint(this.ctx, this.canvas.width, this.ink); }

  load(ink) {
    this.stop();
    this.ink = ink;
    this.redraw();
  }

  apply(m) {
    const k = this.canvas.width / 1000;
    if (m.o === "b") {
      this.ink.push({ c: m.c, w: m.w, p: [...m.p] });
      drawStroke(this.ctx, last(this.ink), k);
    } else if (m.o === "m") {
      const s = last(this.ink);
      if (!s?.p) return;
      const from = s.p.length / 2;
      s.p.push(...m.p);
      drawStroke(this.ctx, s, k, from);
    } else {
      if (m.o === "u") this.ink.pop();
      else this.ink.push({ x: 1 });
      this.redraw();
    }
  }

  // Undo and clear, from the artist's buttons.
  do(o) {
    this.stop();
    if (!this.pen || (!this.ink.length && o === "u")) return;
    this.apply({ o });
    this.send({ o });
  }

  flush() {
    clearTimeout(this.timer);
    this.timer = null;
    if (this.waiting.length) this.send?.({ o: "m", p: this.waiting });
    this.waiting = [];
  }

  stop() {
    this.flush();
    this.pointer = null;
  }

  listen() {
    const el = this.canvas;
    const at = (e, r) => [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map((v) => Math.round(Math.max(-0.05, Math.min(1.05, v)) * 1000));
    el.addEventListener("pointerdown", (e) => {
      if (!this.pen || this.pointer != null || (e.pointerType === "mouse" && e.button !== 0)) return;
      e.preventDefault();
      if (this.ink.reduce((n, s) => n + (s.p?.length ?? 1), 0) > 34_000) return this.full?.(); // the server stops at 40,000
      try { el.setPointerCapture(e.pointerId); } catch { /* already lifted */ }
      this.pointer = e.pointerId;
      const m = { o: "b", ...this.pen, p: at(e, el.getBoundingClientRect()) };
      this.apply(m);
      this.send(m);
    });
    el.addEventListener("pointermove", (e) => {
      if (e.pointerId !== this.pointer || !this.pen) return;
      const r = el.getBoundingClientRect();
      const p = last(this.ink).p;
      let [x, y] = p.slice(-2);
      const fresh = [];
      const moves = e.getCoalescedEvents?.() ?? [];
      for (const ev of moves.length ? moves : [e]) {
        const [nx, ny] = at(ev, r);
        if (Math.hypot(nx - x, ny - y) < 3) continue;
        fresh.push((x = nx), (y = ny));
      }
      if (!fresh.length) return;
      this.apply({ o: "m", p: fresh });
      this.waiting.push(...fresh);
      if (!this.timer) this.timer = setTimeout(() => this.flush(), 35); // about 28 updates a second
    });
    const up = (e) => e.pointerId === this.pointer && this.stop();
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    // iOS: stops the page from scrolling, zooming, or showing the magnifier while drawing.
    el.addEventListener("touchstart", (e) => this.pen && e.preventDefault(), { passive: false });
  }
}
