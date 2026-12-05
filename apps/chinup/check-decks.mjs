// Checks apps/chinup/app/public/decks.js. CI runs it; run it locally with:
//   node apps/chinup/check-decks.mjs
import { DECKS, CATEGORIES } from "./app/public/decks.js";

const errors = [];
const labels = new Map();
for (const [key, d] of Object.entries(DECKS)) {
  const at = `deck "${key}"`;
  if (!/^[a-z0-9]+$/.test(key)) errors.push(`${at}: key should be lowercase letters and digits`);
  if (typeof d.label !== "string" || !d.label.trim()) errors.push(`${at}: needs a label`);
  else if (labels.has(d.label)) errors.push(`${at}: label "${d.label}" is also used by "${labels.get(d.label)}"`);
  else labels.set(d.label, key);
  if (!CATEGORIES.includes(d.category)) errors.push(`${at}: category "${d.category}" is not one of ${CATEGORIES.join(", ")}`);
  if (!/^#[0-9A-F]{6}$/i.test(d.color || "")) errors.push(`${at}: color should look like #33D6B0`);
  if (!Array.isArray(d.words) || d.words.length === 0) { errors.push(`${at}: needs words`); continue; }
  const seen = new Set();
  for (const w of d.words) {
    if (typeof w !== "string" || !w.trim() || w !== w.trim()) errors.push(`${at}: bad word ${JSON.stringify(w)}`);
    else if (seen.has(w)) errors.push(`${at}: "${w}" is listed twice`);
    seen.add(w);
  }
}

if (errors.length) {
  console.error(errors.map((e) => `x ${e}`).join("\n"));
  process.exit(1);
}
const words = Object.values(DECKS).reduce((n, d) => n + d.words.length, 0);
console.log(`ok: ${Object.keys(DECKS).length} decks, ${words} words`);
