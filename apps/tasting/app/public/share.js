// Share cards: a picture of the results (for the host) or of one person's scores (for anyone),
// drawn on a canvas in the browser and handed to the phone's share sheet. Only used after the
// reveal, from data the reveal screen already has.

const W = 1080;
const H = 1350; // 4:5 portrait fits Instagram, Facebook, and X without cropping
const PAD = 80;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const INK = "#fff7f2";
const DIM = "rgba(255, 247, 242, 0.68)";
const GOLD = "#f2c46d";
const MEDALS = ["🥇", "🥈", "🥉"];

function fit(ctx, text, maxWidth) {
  // Cut text to fit one line, with an ellipsis.
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

function wrap(ctx, text, maxWidth, maxLines) {
  const words = String(text).split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth || !line) line = test;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = fit(ctx, `${lines[maxLines - 1]}…`, maxWidth);
  }
  return lines;
}

async function loadImage(url) {
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

function circleImage(ctx, img, x, y, size) {
  if (!img) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(img, x, y, size, size);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

// Background, party name, and footer. Returns the canvas, its context, and where content starts.
function frame(p, subtitle) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#8a3343");
  g.addColorStop(1, "#2e0d14");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = GOLD;
  ctx.font = `700 34px ${FONT}`;
  ctx.fillText("🍷  BLIND TASTING", PAD, PAD + 30);

  ctx.fillStyle = INK;
  ctx.font = `800 76px ${FONT}`;
  let y = PAD + 130;
  for (const line of wrap(ctx, p.name, W - PAD * 2, 2)) {
    ctx.fillText(line, PAD, y);
    y += 84;
  }
  ctx.fillStyle = DIM;
  ctx.font = `500 34px ${FONT}`;
  ctx.fillText(fit(ctx, subtitle, W - PAD * 2), PAD, y - 18);

  ctx.fillStyle = DIM;
  ctx.font = `500 30px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText(`Host your own blind tasting at ${location.host}`, W / 2, H - 56);
  ctx.textAlign = "left";
  return { canvas, ctx, top: y + 30 };
}

const toBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
const avg = (n) => (n == null ? "–" : n.toFixed(1));

function ranks(items) {
  let rank = 0;
  let last;
  return items.map((it, i) => (it.avg !== last ? ((last = it.avg), (rank = i + 1)) : rank));
}

// The overall ranking, best first.
export async function resultsCard(p) {
  const subtitle = [p.theme, `${p.items.length} entries`, `${p.members.length} tasters`, `hosted by ${p.hostName}`].filter(Boolean).join(" · ");
  const { canvas, ctx, top } = frame(p, subtitle);
  const r = ranks(p.items);
  const footerTop = H - 130;
  const rowsFit = Math.min(p.items.length, 8);
  const rowH = Math.min(118, Math.floor((footerTop - top) / Math.max(rowsFit, 1)));
  const avatars = await Promise.all(p.items.slice(0, rowsFit).map((it) => loadImage(it.ownerAvatar)));
  let y = top;
  p.items.slice(0, rowsFit).forEach((it, i) => {
    const first = r[i] === 1 && it.avg != null;
    roundRect(ctx, PAD - 20, y, W - PAD * 2 + 40, rowH - 14, 26, first ? "rgba(242, 196, 109, 0.22)" : "rgba(255, 255, 255, 0.08)");
    const mid = y + (rowH - 14) / 2;
    ctx.textBaseline = "middle";
    ctx.font = `700 ${first ? 56 : 46}px ${FONT}`;
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.fillText(it.avg != null && r[i] <= 3 ? MEDALS[r[i] - 1] : String(r[i]), PAD + 32, mid);
    ctx.textAlign = "left";
    const size = Math.min(56, rowH - 50);
    circleImage(ctx, avatars[i], PAD + 84, mid - size / 2, size);
    const textX = PAD + 84 + size + 22;
    ctx.font = `800 ${first ? 44 : 38}px ${FONT}`;
    ctx.fillText(fit(ctx, it.label, W - PAD - 190 - textX), textX, mid - 18);
    ctx.font = `500 28px ${FONT}`;
    ctx.fillStyle = DIM;
    ctx.fillText(fit(ctx, `brought by ${it.owner} · #${it.number}`, W - PAD - 190 - textX), textX, mid + 24);
    ctx.textAlign = "right";
    ctx.fillStyle = first ? GOLD : INK;
    ctx.font = `800 ${first ? 66 : 56}px ${FONT}`;
    ctx.fillText(avg(it.avg), W - PAD, mid);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    y += rowH;
  });
  if (p.items.length > rowsFit) {
    ctx.fillStyle = DIM;
    ctx.font = `500 30px ${FONT}`;
    ctx.fillText(`+ ${p.items.length - rowsFit} more`, PAD, y + 20);
  }
  return toBlob(canvas);
}

// One person's scores, highest first, with where their own entry placed.
export async function myScoresCard(p, me) {
  const r = ranks(p.items);
  const rated = p.items
    .map((it, i) => ({ it, place: r[i], mine: it.ratings.find((x) => x.me) }))
    .filter((x) => x.mine)
    .sort((a, b) => b.mine.score - a.mine.score);
  const own = p.items.map((it, i) => ({ it, place: r[i] })).filter((x) => x.it.mine);

  const { canvas, ctx, top } = frame(p, [p.theme, `hosted by ${p.hostName}`].filter(Boolean).join(" · "));
  const avatar = await loadImage(me.avatar);
  circleImage(ctx, avatar, PAD, top, 96);
  ctx.fillStyle = INK;
  ctx.font = `800 52px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText(fit(ctx, `${me.name}'s scores`, W - PAD * 2 - 120), PAD + 120, top + 48);
  ctx.textBaseline = "alphabetic";

  let y = top + 140;
  const ownH = own.length ? 70 + own.length * 50 : 0;
  const footerTop = H - 130 - ownH;
  const rowsFit = Math.min(rated.length, Math.max(1, Math.floor((footerTop - y) / 96)));
  const rowH = Math.min(110, Math.floor((footerTop - y) / Math.max(rowsFit, 1)));
  for (const { it, place, mine } of rated.slice(0, rowsFit)) {
    roundRect(ctx, PAD - 20, y, W - PAD * 2 + 40, rowH - 14, 24, "rgba(255, 255, 255, 0.08)");
    const mid = y + (rowH - 14) / 2;
    ctx.textBaseline = "middle";
    ctx.fillStyle = GOLD;
    ctx.font = `800 54px ${FONT}`;
    ctx.fillText(String(mine.score), PAD + 4, mid);
    const scoreW = ctx.measureText(String(mine.score)).width;
    ctx.fillStyle = DIM;
    ctx.font = `600 26px ${FONT}`;
    ctx.fillText("/10", PAD + 8 + scoreW, mid + 10);
    const textX = PAD + 150;
    ctx.fillStyle = INK;
    ctx.font = `800 38px ${FONT}`;
    ctx.fillText(fit(ctx, it.label, W - PAD - 40 - textX), textX, mid - 18);
    ctx.fillStyle = DIM;
    ctx.font = `500 27px ${FONT}`;
    ctx.fillText(fit(ctx, `${it.owner} · group ${avg(it.avg)} · placed ${place} of ${p.items.length}`, W - PAD - 40 - textX), textX, mid + 24);
    ctx.textBaseline = "alphabetic";
    y += rowH;
  }
  if (rated.length > rowsFit) {
    ctx.fillStyle = DIM;
    ctx.font = `500 28px ${FONT}`;
    ctx.fillText(`+ ${rated.length - rowsFit} more`, PAD, y + 16);
    y += 30;
  }
  if (own.length) {
    y = H - 130 - ownH + 40;
    ctx.fillStyle = GOLD;
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText("WHAT I BROUGHT", PAD, y);
    ctx.font = `600 34px ${FONT}`;
    ctx.fillStyle = INK;
    for (const { it, place } of own) {
      y += 50;
      const medal = it.avg != null && place <= 3 ? `${MEDALS[place - 1]} ` : "";
      const tail = `: placed ${place} of ${p.items.length} (${avg(it.avg)})`;
      ctx.fillText(fit(ctx, `${medal}${it.label}`, W - PAD * 2 - ctx.measureText(tail).width) + tail, PAD, y);
    }
  }
  return toBlob(canvas);
}

// Opens the phone's share sheet with the image, or saves it where sharing files isn't supported.
// Must be called straight from a tap.
export async function shareImage(blob, filename, text) {
  const file = new File([blob], filename, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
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
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
