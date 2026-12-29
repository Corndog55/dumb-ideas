// The avatar itself: which fields it has, the short code that describes one, and the SVG drawing.
// Runs in the browser and on the server (GET /a/<code>.svg).
import { INK, p, ln, el, g, NS, both, mix, dark, light } from "./draw.js";
import { SKINS, HAIRS, EYES, BRIGHTS, LIPS, BACKS, FURS } from "./palettes.js";
import * as P from "./parts-people.js";
import * as W from "./parts-wear.js";
import { KINDS } from "./parts-kinds.js";

// The code is "a" plus one character per field, in this order. APPEND ONLY: add new fields at the end.
export const FIELDS = {
  kind: KINDS, fur: FURS, bg: BACKS, pattern: W.PATTERNS, skin: SKINS, head: P.HEADS, ears: P.EARS, earring: P.EARRINGS,
  hair: P.HAIR, hairC: HAIRS, brow: P.BROWS, eyes: P.EYE, eyeC: EYES, nose: P.NOSES, mouth: P.MOUTHS, lip: [null, ...LIPS],
  beard: P.BEARDS, beardC: HAIRS, cheeks: P.CHEEKS, mark: P.MARKS, glasses: W.GLASSES, glassC: BRIGHTS,
  hat: W.HATS, hatC: BRIGHTS, top: W.TOPS, topC: BRIGHTS, trimC: BRIGHTS, extra: W.EXTRAS,
};
const KEYS = Object.keys(FIELDS);
const CH = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";

export const typeOf = (a) => KINDS[a.kind].type;
export const encode = (a) => "a" + KEYS.map((k) => CH[a[k] || 0]).join("");

// Returns a full avatar, or null if the text isn't a code. Unknown or missing parts fall back to the first choice.
export function decode(code) {
  if (typeof code !== "string" || !/^a[\w-]{1,60}$/.test(code)) return null;
  const a = {};
  KEYS.forEach((k, i) => {
    const v = CH.indexOf(code[i + 1] ?? "0");
    a[k] = v >= 0 && v < FIELDS[k].length ? v : 0;
  });
  return a;
}

// Which choices make sense for this kind of avatar. The editor hides the rest; the drawing skips them.
export function allowed(a, field) {
  const kind = KINDS[a.kind];
  const t = kind.type;
  switch (field) {
    case "skin": case "head": case "ears": return t === "person";
    case "nose": return t !== "animal";
    case "fur": return t !== "person";
    case "hair": case "hairC": return t !== "food" && !kind.noHair;
    case "top": case "topC": return t !== "food" && !kind.noBody;
    case "mouth": case "lip": return !kind.ownMouth;
    case "beard": case "beardC": return !kind.ownMouth;
    case "earring": return t === "person";
    default: return true;
  }
}
// Foods have no head outline, so beards and face paint that need one are skipped.
export const optionAllowed = (a, field, i) => typeOf(a) !== "food" || !((field === "beard" && i > 0 && !P.BEARDS[i].over) || (field === "mark" && P.MARKS[i].clip));

let count = 0;
// size adds width and height (needed to turn it into a picture). view crops, for the thumbnails.
export function render(a, { size, view = "0 0 400 400", bare = false } = {}) {
  const uid = `v${(count = (count + 1) % 1e6)}`;
  const kind = KINDS[a.kind], t = kind.type;
  const has = (f) => allowed(a, f);
  const o = (f) => FIELDS[f][a[f]];
  const tones = (k, v) => ({ [k]: v, [k + "D"]: dark(v), [k + "L"]: light(v) });
  const fur = o("fur") || kind.fur || "#ffffff";
  const face = t === "person" ? o("skin") : fur;
  const glassC = o("glassC"), bg = o("bg");
  const c = {
    uid, face, line: dark(face, 0.45), skin: face, skinD: dark(face, 0.16),
    ...tones("fur", fur), ...tones("hair", o("hairC")), ...tones("beard", o("beardC")), ...tones("hat", o("hatC")), ...tones("top", o("topC")),
    brow: t === "person" ? mix(o("hairC"), INK, 0.35) : mix(dark(fur, 0.6), INK, 0.4),
    trim: o("trimC"), eye: o("eyeC"), lip: o("lip"), glass: glassC, shadow: o("trimC"), bg, bg2: light(bg, 0.32),
  };

  const headD = t === "person" ? o("head").d : kind.head;
  const hat = o("hat"), hairS = has("hair") ? o("hair") : P.HAIR[0], beard = has("beard") && optionAllowed(a, "beard", a.beard) ? o("beard") : P.BEARDS[0];
  const covered = hat.cut != null && !kind.hat;
  const defs = `<defs><clipPath id="${uid}h"><path d="${headD || kind.clip || "M0 0H400V400H0Z"}"/></clipPath><clipPath id="${uid}b"><path d="${W.BODY_PATH}"/></clipPath>` +
    (kind.clip ? `<clipPath id="${uid}k"><path d="${kind.clip}"/></clipPath>` : "") +
    (covered ? `<clipPath id="${uid}c"><rect x="-20" y="${hat.cut}" width="440" height="400"/></clipPath>` : "") + "</defs>";
  const clip = (id, s) => `<g clip-path="url(#${uid}${id})">${s}</g>`;

  const back = bare ? "" : o("pattern").d(c);
  let s = "";
  if (t === "food") {
    s += kind.body(c);
  } else {
    // Hair that is too tall for a hat swaps to a flatter version; the rest is clipped at the brim.
    if (hairS.back && !(covered && hairS.hat)) s += covered ? clip("c", hairS.back(c)) : hairS.back(c);
    if (kind.under) s += kind.under(c);
    if (!kind.noBody) {
      s += p("M164 270 H236 V336 C228 354 172 354 164 336Z", c.skinD);
      s += o("top").d(c);
    }
    if (t === "person") s += o("ears").d(c, o("head").w);
    s += p(headD, c.skinD, NS) + clip("h", g("translate(-7 -9)", p(headD, face, NS)) + (kind.face ? kind.face(c) : ""));
  }

  const shift = (m, x, y, body) => (m ? g(`translate(${m[0]} ${m[1]}) translate(${x} ${y}) scale(${m[2]}) translate(${-x} ${-y})`, body) : body);
  const mark = optionAllowed(a, "mark", a.mark) ? o("mark") : P.MARKS[0];
  let f = "";
  if (mark.clip) s += clip("h", mark.d(c));
  if (beard.under && beard.clip) s += clip("h", beard.under(c));
  if (headD) s += p(headD, "none");
  if (beard.under && !beard.clip) s += beard.under(c);
  s += o("cheeks").d(c);
  if (mark.low) s += mark.d(c);
  if (mark.eye) f += mark.d(c);
  if (has("mouth")) s += shift(kind.mouth, 200, 270, o("mouth").d(c));
  if (has("nose")) s += o("nose").d(c);
  if (beard.over) s += shift(kind.mouth, 200, 270, beard.over(c));
  if (!mark.clip && !mark.low && !mark.eye) s += mark.d(c);
  f += o("eyes").d(c) + g("translate(0 -5)", o("brow").d(c));
  s += shift(kind.eyes, 200, 208, f);

  if (hairS.front) s += covered ? (hairS.hat ? clip("c", hairS.hat(c)) : clip("c", hairS.front(c))) : hairS.front(c);
  if (kind.over) s += kind.over(c);
  if (has("earring")) s += o("earring").d(c);
  s += shift(kind.eyes, 200, 208, o("glasses").d(c));
  s += kind.hat ? g(`translate(0 ${kind.hat[0]}) translate(200 140) scale(${kind.hat[1]}) translate(-200 -140)`, hat.d(c)) : hat.d(c);
  const fit = t === "food" && a.hat ? 0.86 : kind.scale; // foods fill the frame, so make room for a hat
  if (fit) s = g(`translate(200 400) scale(${fit}) translate(-200 -400)`, s);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}"${size ? ` width="${size}" height="${size}"` : ""} stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${defs}${back}${s}${o("extra").d(c)}</svg>`;
}

// ---------- random ----------
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rnd(arr.length)];
const maybe = (chance, n) => (Math.random() < chance ? 1 + rnd(n - 1) : 0);

// keep: fields to leave alone (used by "shuffle this tab"). type: limit to people, animals, or food.
export function random(from = null, only = null, type = null) {
  const F = FIELDS, n = (k) => F[k].length;
  const kinds = KINDS.map((k, i) => i).filter((i) => !type || KINDS[i].type === type);
  const r = {
    kind: type ? pick(kinds) : Math.random() < 0.5 ? 0 : 1 + rnd(n("kind") - 1),
    fur: maybe(0.2, n("fur")), bg: rnd(n("bg")), pattern: rnd(n("pattern")),
    skin: Math.random() < 0.94 ? rnd(10) : 10 + rnd(n("skin") - 10),
    head: rnd(n("head")), ears: Math.random() < 0.8 ? rnd(3) : rnd(n("ears")), earring: maybe(0.3, n("earring")),
    hair: rnd(n("hair")), hairC: Math.random() < 0.75 ? rnd(11) : rnd(n("hairC")),
    brow: rnd(n("brow") - 1), eyes: Math.random() < 0.75 ? rnd(11) : rnd(n("eyes")), eyeC: rnd(n("eyeC")),
    nose: Math.random() < 0.9 ? rnd(8) : rnd(n("nose") - 1), mouth: rnd(n("mouth")), lip: maybe(0.25, n("lip")),
    beard: maybe(0.25, n("beard")), beardC: 0, cheeks: maybe(0.4, n("cheeks")), mark: maybe(0.12, n("mark")),
    glasses: maybe(0.32, n("glasses")), glassC: rnd(n("glassC")), hat: maybe(0.4, n("hat")), hatC: rnd(n("hatC")),
    top: rnd(n("top") - 1), topC: rnd(n("topC")), trimC: rnd(n("trimC")), extra: maybe(0.22, n("extra")),
  };
  r.beardC = r.hairC;
  if (r.trimC === r.topC) r.trimC = (r.trimC + 5) % n("trimC");
  if (KINDS[r.kind].type !== "person") {
    if (!only) r.hair = maybe(0.15, n("hair"));
    if (Math.random() < 0.7) r.beard = 0;
    r.nose = Math.random() < 0.5 ? n("nose") - 1 : r.nose; // most foods look best with no nose
    r.brow = Math.random() < 0.5 ? n("brow") - 1 : r.brow;
  }
  for (const k of ["beard", "mark"]) if (!optionAllowed(r, k, r[k])) r[k] = 0;
  if (!only || !from) return r;
  const out = { ...from };
  for (const k of only) out[k] = r[k];
  return out;
}
