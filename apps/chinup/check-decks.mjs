// Checks apps/chinup/app/public/decks.js and its media files. CI runs it; run it locally with:
//   node apps/chinup/check-decks.mjs
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { DECKS, CATEGORIES } from "./app/public/decks.js";

const MEDIA = join(import.meta.dirname, "app/public/media");
const IMAGE = /\.(svg|png|jpe?g|webp|gif)$/i;
const SOUND = /\.mp3$/i;            // mp3 decodes on every phone browser
const MAX_FILE_KB = 400;            // keep rounds quick to load on a phone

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
  if ("words" in d) errors.push(`${at}: "words" was renamed to "cards"`);
  if (!Array.isArray(d.cards) || d.cards.length === 0) { errors.push(`${at}: needs cards`); continue; }

  const seen = new Set();
  const used = new Set();
  for (const c of d.cards) {
    const text = typeof c === "string" ? c : c && c.text;
    if (typeof text !== "string" || !text.trim() || text !== text.trim()) { errors.push(`${at}: bad card ${JSON.stringify(c)}`); continue; }
    if (seen.has(text)) errors.push(`${at}: "${text}" is listed twice`);
    seen.add(text);
    if (typeof c === "string") continue;
    const extra = Object.keys(c).filter((k) => !["text", "image", "sound"].includes(k));
    if (extra.length) errors.push(`${at}: "${text}" has unknown field(s) ${extra.join(", ")}`);
    if (!c.image && !c.sound) errors.push(`${at}: "${text}" is an object card with no image or sound (use plain text instead)`);
    for (const [field, pattern] of [["image", IMAGE], ["sound", SOUND]]) {
      const file = c[field];
      if (!file) continue;
      if (!pattern.test(file) || file.includes("/")) { errors.push(`${at}: "${text}" ${field} "${file}" should be a file name like ${field === "image" ? "lion.jpg" : "lion.mp3"}`); continue; }
      const path = join(MEDIA, key, file);
      if (!existsSync(path)) errors.push(`${at}: "${text}" ${field} missing: media/${key}/${file}`);
      else if (statSync(path).size > MAX_FILE_KB * 1024) errors.push(`${at}: media/${key}/${file} is over ${MAX_FILE_KB} KB; shrink it`);
      used.add(file);
    }
  }
  if (used.size) {
    if (!d.credit || !d.credit.text || !/^https:\/\//.test(d.credit.url || "")) errors.push(`${at}: decks with pictures or sounds need credit: { text, url } (source and license)`);
    for (const f of existsSync(join(MEDIA, key)) ? readdirSync(join(MEDIA, key)) : []) {
      if ((IMAGE.test(f) || SOUND.test(f)) && !used.has(f)) errors.push(`${at}: media/${key}/${f} is not used by any card`);
    }
  }
}
for (const dir of existsSync(MEDIA) ? readdirSync(MEDIA) : []) {
  if (!DECKS[dir]) errors.push(`media/${dir}: no deck with that key`);
}

if (errors.length) {
  console.error(errors.map((e) => `x ${e}`).join("\n"));
  process.exit(1);
}
const cards = Object.values(DECKS).reduce((n, d) => n + d.cards.length, 0);
console.log(`ok: ${Object.keys(DECKS).length} decks, ${cards} cards`);
