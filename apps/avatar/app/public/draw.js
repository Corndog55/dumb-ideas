// Tiny SVG string helpers shared by the part files. The canvas is 400 x 400.
// The face sits at x=200: eyes y=208, nose y=238, mouth y=270, chin about y=308.
export const INK = "#241a2e";

export const p = (d, fill, ex = "") => `<path d="${d}" fill="${fill}" ${ex}/>`;
export const ln = (d, stroke = INK, w = 6, ex = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" ${ex}/>`;
export const ci = (x, y, r, fill, ex = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${ex}/>`;
export const el = (x, y, rx, ry, fill, ex = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${ex}/>`;
export const rc = (x, y, w, h, r, fill, ex = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${ex}/>`;
export const NS = 'stroke="none"';
export const g = (t, s) => `<g transform="${t}">${s}</g>`;
export const flip = (s) => g("matrix(-1 0 0 1 400 0)", s);
export const both = (s) => s + flip(s);

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const x = rgb(a), y = rgb(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
export const dark = (c, t = 0.22) => mix(c, "#1a0f2e", t);
export const light = (c, t = 0.28) => mix(c, "#ffffff", t);

export function star(x, y, r, fill, ex = "", inner = 0.45, n = 5) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * inner : r;
    d += `${i ? "L" : "M"}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`;
  }
  return p(d + "Z", fill, ex);
}
export const heart = (x, y, s, fill, ex = "") =>
  p(`M${x} ${y + s} C${x - s * 1.7} ${y - s * 0.1} ${x - s * 0.9} ${y - s * 1.25} ${x} ${y - s * 0.4} C${x + s * 0.9} ${y - s * 1.25} ${x + s * 1.7} ${y - s * 0.1} ${x} ${y + s}Z`, fill, ex);
