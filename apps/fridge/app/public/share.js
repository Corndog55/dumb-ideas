// Makes pictures to share or save: the final results, or one drawing.
import { paint } from "./board.js";

const W = 1080, H = 1350, PAD = 70;
const INK = "#17302e", RED = "#d7352b", SHOW = "Lilita, sans-serif", BODY = "system-ui, sans-serif";

async function fridge() {
  await document.fonts.load("80px Lilita").catch(() => {});
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#a9d8cf";
  ctx.fillRect(0, 0, W, H);
  return { canvas, ctx };
}

// Shrinks to fit max, then trims with "…" if even the smallest size is too wide.
function line(ctx, text, x, y, { size, color = INK, font = SHOW, align = "center", max = W - PAD * 2 }) {
  const min = Math.min(size, Math.max(20, size * 0.5));
  do ctx.font = `${size}px ${font}`; while (ctx.measureText(text).width > max && (size -= 2) > min);
  const chars = [...String(text)];
  while (chars.length > 1 && ctx.measureText(text).width > max) text = `${chars.slice(0, -1).join("").trimEnd()}…`, chars.pop();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

// A drawing on a sheet of paper with a magnet, with room under it for a caption if there is one.
function hang(ctx, d, x, y, size, caption = 0) {
  ctx.shadowColor = "rgba(20,50,50,.35)";
  ctx.shadowBlur = size / 30;
  ctx.shadowOffsetY = size / 66;
  ctx.fillStyle = "#fff";
  ctx.fillRect(x, y, size, size + caption);
  ctx.shadowColor = "transparent";
  const page = Object.assign(document.createElement("canvas"), { width: size, height: size });
  paint(page.getContext("2d"), size, d.ink);
  ctx.drawImage(page, x, y);
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(x + size / 2, y + 2, 14 + size / 47, 0, 7);
  ctx.fill();
}

const toBlob = (canvas) => new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't make the picture"))), "image/png"));

export async function drawingPicture(d) {
  const { canvas, ctx } = await fridge();
  hang(ctx, d, PAD, 90, W - PAD * 2);
  line(ctx, d.word, W / 2, 1160, { size: 100, color: RED });
  line(ctx, `by ${d.by}, guessed by ${d.winner || "nobody"}`, W / 2, 1230, { size: 42, font: BODY });
  line(ctx, location.host, W / 2, 1305, { size: 32, color: "#2f5450", font: BODY });
  return toBlob(canvas);
}

async function face(src) {
  const img = new Image();
  img.src = src;
  try { await img.decode(); return img; } catch { return null; }
}

const MAX_ROWS = 4, MAX_DRAWINGS = 6, ROW = 76;

// people: ranked, best first, each with a place. title is the headline from the final screen.
export async function resultsPicture(people, title, drawings) {
  const { canvas, ctx } = await fridge();
  const rows = people.slice(0, MAX_ROWS);
  const faces = await Promise.all(rows.map((p) => face(p.avatar)));
  line(ctx, "Fridge Worthy", W / 2, 100, { size: 60 });
  line(ctx, title, W / 2, 200, { size: 92, color: RED });

  let y = 240;
  ctx.textBaseline = "middle";
  rows.forEach((p, i) => {
    const mid = y + ROW / 2;
    ctx.fillStyle = p.place === 1 ? "#f5c518" : "#f4fbf9";
    ctx.beginPath();
    ctx.roundRect(PAD, y + 4, W - PAD * 2, ROW - 8, 20);
    ctx.fill();
    line(ctx, p.place, PAD + 45, mid + 3, { size: 42 });
    if (faces[i]) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(PAD + 120, mid, 30, 0, 7);
      ctx.clip();
      ctx.drawImage(faces[i], PAD + 90, mid - 30, 60, 60);
      ctx.restore();
    }
    line(ctx, p.name, PAD + 172, mid + 2, { size: 40, font: BODY, align: "left", max: 560 });
    line(ctx, p.score, W - PAD - 30, mid + 3, { size: 48, align: "right", max: 170 });
    y += ROW;
  });
  ctx.textBaseline = "alphabetic";
  if (people.length > rows.length) line(ctx, `and ${people.length - rows.length} more`, W / 2, (y += 40), { size: 30, font: BODY });

  // The drawings, as big as the space left allows. Ones that somebody got come first.
  const wall = [...drawings].sort((a, b) => Boolean(b.winner) - Boolean(a.winner)).slice(0, MAX_DRAWINGS);
  const GAP = 34, CAPTION = 50, top = y + 36, room = H - 80 - top;
  let best = { size: 0, cols: 1 };
  for (let cols = 1; cols <= wall.length; cols++) {
    const n = Math.ceil(wall.length / cols);
    const size = Math.floor(Math.min((W - PAD * 2 - GAP * (cols - 1)) / cols, (room - GAP * (n - 1)) / n - CAPTION));
    if (size > best.size) best = { size, cols };
  }
  const { size, cols } = best;
  const lines = Math.ceil(wall.length / cols);
  const start = top + Math.max(0, (room - lines * (size + CAPTION) - (lines - 1) * GAP) / 2);
  wall.forEach((d, i) => {
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, wall.length - row * cols);
    const x = (W - inRow * size - (inRow - 1) * GAP) / 2 + (i % cols) * (size + GAP);
    const at = start + row * (size + CAPTION + GAP);
    hang(ctx, d, x, at, size, CAPTION);
    line(ctx, size < 380 ? d.word : `${d.word} by ${d.by}`, x + size / 2, at + size + 34, { size: 30, font: BODY, max: size - 20 });
  });
  line(ctx, `Draw badly with your friends: ${location.host}`, W / 2, H - 32, { size: 32, color: "#2f5450", font: BODY });
  return toBlob(canvas);
}

// Opens the phone's share sheet with the picture, or saves it where sharing files isn't supported.
// Must be called straight from a tap.
export async function shareImage(blob, filename, words) {
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: words });
      return "shared";
    } catch (e) {
      if (e.name === "AbortError") return "cancelled";
    }
  }
  saveImage(blob, filename);
  return "saved";
}

export function saveImage(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
