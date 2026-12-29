// The results picture: drawn on a canvas in the browser and handed to the phone's share sheet.
// It shows names, avatars and scores only. Nobody's answers go into it.

const W = 1080;
const H = 1350; // 4:5 portrait fits Instagram, Facebook, and X without cropping
const PAD = 80;
const FONT = 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
// The light palette from style.css, whatever theme the phone uses.
const BG = "#fbf1dc", CARD = "#fffaf0", INK = "#2b1d2e", DIM = "#6f5d66", TRACK = "#f1e1bf", TEAL = "#0b6e69", TOMATO = "#bf3a1f", GOLD = "#e3a21a";
const MEDALS = ["🥇", "🥈", "🥉"];
const MAX_ROWS = 6;

function text(ctx, s, x, y, { size, weight = 800, color = INK, align = "left", max = Infinity, min = size }) {
  // Shrinks to fit first (down to min), then cuts with an ellipsis.
  let t = String(s);
  const set = (px) => (ctx.font = `${weight} ${px}px ${FONT}`);
  let px = size;
  set(px);
  while (ctx.measureText(t).width > max && px > min) set((px -= 2));
  if (ctx.measureText(t).width > max) {
    const chars = [...t]; // whole characters, so an emoji in a name is never cut in half
    while (chars.length > 1 && ctx.measureText(`${chars.join("")}…`).width > max) chars.pop();
    t = `${chars.join("").trimEnd()}…`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(t, x, y);
}

function box(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 6;
    ctx.stroke();
  }
}

async function loadImage(url) {
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    return null; // the picture still works without one avatar
  }
}

function face(ctx, img, cx, cy, size, ring) {
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2 + size * 0.05, 0, Math.PI * 2);
  ctx.fillStyle = ring;
  ctx.fill();
  if (!img) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  ctx.restore();
}

function bar(ctx, x, y, w, h, part, color) {
  box(ctx, x, y, w, h, h / 2, TRACK);
  if (part > 0) box(ctx, x, y, Math.max(h, w * part), h, h / 2, color);
}

// One couple played: a big portrait of the pair, their score, and who knew whom better.
function drawPair(ctx, c, imgs, verdict) {
  const rounds = c.outOf / 2;
  face(ctx, imgs[1], W / 2 + 118, 440, 250, BG);
  face(ctx, imgs[0], W / 2 - 118, 440, 250, BG);
  text(ctx, `${c.a.name} & ${c.b.name}`, W / 2, 640, { size: 66, min: 40, align: "center", max: W - PAD * 2 });
  text(ctx, c.score, W / 2, 850, { size: 210, weight: 900, color: TOMATO, align: "center" });
  text(ctx, `out of ${c.outOf}`, W / 2, 905, { size: 40, weight: 600, color: DIM, align: "center" });
  text(ctx, verdict, W / 2, 985, { size: 46, min: 34, align: "center", max: W - PAD * 2 });
  [[c.a, c.b, c.aRight, TEAL], [c.b, c.a, c.bRight, TOMATO]].forEach(([x, y, n, color], i) => {
    const top = 1050 + i * 95;
    text(ctx, `${x.name} knew ${y.name}`, PAD, top + 22, { size: 34, min: 26, weight: 700, max: W - PAD * 2 - 130 });
    text(ctx, `${n}/${rounds}`, W - PAD, top + 22, { size: 36, align: "right" });
    bar(ctx, PAD, top + 40, W - PAD * 2, 20, rounds ? n / rounds : 0, color);
  });
}

// Several couples: the ranking, best first.
function drawRanking(ctx, couples, imgs, title, verdict) {
  text(ctx, title, PAD, 355, { size: 68, min: 42, max: W - PAD * 2 });
  text(ctx, `${verdict} Scores are out of ${couples[0].outOf}.`, PAD, 412, { size: 36, min: 28, weight: 600, color: DIM, max: W - PAD * 2 });
  // With more couples than rows, the last line says how many are left off.
  const shown = couples.slice(0, MAX_ROWS);
  const top = 455;
  const rowH = Math.min(190, (H - 150 - top - (couples.length > shown.length ? 50 : 0)) / shown.length);
  shown.forEach((c, i) => {
    const y = top + i * rowH;
    const h = rowH - 16;
    const mid = y + h / 2;
    const first = c.place === 1;
    box(ctx, PAD - 24, y, W - PAD * 2 + 48, h, 32, CARD, first ? GOLD : null);
    ctx.textBaseline = "middle";
    text(ctx, MEDALS[c.place - 1] ?? c.place, PAD + 32, mid, { size: 52, align: "center" });
    const size = Math.min(92, h - 30);
    face(ctx, imgs[i * 2 + 1], PAD + 128 + size * 0.75, mid, size, CARD);
    face(ctx, imgs[i * 2], PAD + 128, mid, size, CARD);
    const x = PAD + 128 + size * 1.25 + 26;
    const max = W - PAD - 130 - x;
    text(ctx, `${c.a.name} & ${c.b.name}`, x, mid - 17, { size: 40, min: 28, max });
    text(ctx, `${c.a.name} knew ${c.aRight} · ${c.b.name} knew ${c.bRight}`, x, mid + 27, { size: 28, min: 22, weight: 600, color: DIM, max });
    text(ctx, c.score, W - PAD, mid, { size: first ? 80 : 66, weight: 900, color: first ? TOMATO : INK, align: "right" });
    ctx.textBaseline = "alphabetic";
  });
  if (couples.length > shown.length) {
    text(ctx, `+ ${couples.length - shown.length} more`, W / 2, H - 125, { size: 32, weight: 600, color: DIM, align: "center" });
  }
}

// couples: ranked, best first, each with a place. title and verdict are the words from the results screen.
export async function resultsPicture(couples, title, verdict) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = TEAL;
  ctx.fillRect(0, 0, W / 2, 22);
  ctx.fillStyle = TOMATO;
  ctx.fillRect(W / 2, 0, W / 2, 22);

  const imgs = await Promise.all(couples.slice(0, MAX_ROWS).flatMap((c) => [loadImage(c.a.avatar), loadImage(c.b.avatar)]));
  const solo = couples.length === 1;
  if (solo) {
    text(ctx, "How well do you", W / 2, 135, { size: 62, weight: 900, align: "center" });
    text(ctx, "know me?", W / 2, 215, { size: 84, weight: 900, color: TOMATO, align: "center" });
    drawPair(ctx, couples[0], imgs, verdict);
  } else {
    text(ctx, "How well do you", PAD, 125, { size: 62, weight: 900 });
    text(ctx, "know me?", PAD, 210, { size: 84, weight: 900, color: TOMATO });
    drawRanking(ctx, couples, imgs, title, verdict);
  }
  text(ctx, `Play it with your favorite person: ${location.host}`, W / 2, H - 55, { size: 32, min: 24, weight: 600, color: DIM, align: "center", max: W - PAD * 2 });
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't make the picture"))), "image/png"));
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
