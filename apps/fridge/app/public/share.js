// Makes a picture of one drawing on the fridge, to share or save.
import { paint } from "./board.js";

const W = 1080, H = 1350;

export async function drawingPicture(d) {
  await document.fonts.load("80px Lilita").catch(() => {});
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#a9d8cf";
  ctx.fillRect(0, 0, W, H);

  ctx.shadowColor = "rgba(20,50,50,.35)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = "#fff";
  ctx.fillRect(70, 90, 940, 940);
  ctx.shadowColor = "transparent";
  const page = Object.assign(document.createElement("canvas"), { width: 940, height: 940 });
  paint(page.getContext("2d"), 940, d.ink);
  ctx.drawImage(page, 70, 90);
  ctx.fillStyle = "#d7352b";
  ctx.beginPath();
  ctx.arc(W / 2, 92, 34, 0, 7);
  ctx.fill();

  const line = (text, y, size, color, font) => {
    do ctx.font = `${size}px ${font}`; while (ctx.measureText(text).width > W - 120 && (size -= 4) > 20);
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.fillText(text, W / 2, y);
  };
  line(d.word, 1160, 100, "#d7352b", "Lilita, sans-serif");
  line(`by ${d.by}${d.winner ? `, guessed by ${d.winner}` : ", guessed by nobody"}`, 1230, 42, "#17302e", "system-ui, sans-serif");
  line(location.host, 1305, 32, "#2f5450", "system-ui, sans-serif");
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
