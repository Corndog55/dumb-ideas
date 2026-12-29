// Checks every avatar part: it draws, the drawing is well formed, and codes survive a round trip.
import { FIELDS, encode, decode, render, random, allowed } from "./app/public/avatar.js";

const errors = new Set();
const base = decode("a0");
function check(a, what) {
  try {
    const back = decode(encode(a));
    if (JSON.stringify(back) !== JSON.stringify({ ...base, ...a })) errors.add(`${what}: code does not round trip`);
    const svg = render(a, { size: 64 });
    if (/undefined|NaN|\[object|null/.test(svg)) errors.add(`${what}: bad value in the drawing`);
    const open = [];
    for (const [, close, tag, self] of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
      if (close) { if (open.pop() !== tag) errors.add(`${what}: tags don't match`); }
      else if (!self) open.push(tag);
    }
    if (open.length) errors.add(`${what}: unclosed <${open.join(", ")}>`);
    if (svg.length > 40_000) errors.add(`${what}: drawing is over 40 KB`);
  } catch (e) {
    errors.add(`${what}: ${e.message}`);
  }
}
for (const [f, list] of Object.entries(FIELDS)) {
  if (list.length > 64) errors.add(`${f}: at most 64 choices fit in one code character`);
  list.forEach((_, i) => { for (const kind of [0, 1, 7, 24]) check({ ...base, kind, [f]: i }, `${f} ${i}`); });
}
// Foods have no head outline to cut paint and beards to, so those must not be drawn on them.
FIELDS.kind.forEach((k, kind) => {
  if (k.type !== "food") return;
  FIELDS.mark.forEach((m, mark) => { if (m.clip && /url\(#v\d+h\)/.test(render({ ...base, kind, mark }))) errors.add(`${m.n} is drawn on ${k.n}, which has no head outline`); });
});
for (let i = 0; i < 3000; i++) check(random(), "random avatar");
for (const junk of ["", "b00", "a", "a!", "<svg>", null, 5, "a" + "0".repeat(99)]) if (decode(junk)) errors.add(`accepted a bad code: ${junk}`);
if (!decode("a__________________________________") || !allowed(base, "skin")) errors.add("unknown choices should fall back");

if (errors.size) {
  console.error([...errors].slice(0, 40).map((e) => `x avatar: ${e}`).join("\n"));
  process.exit(1);
}
console.log(`ok: avatar parts (${Object.values(FIELDS).reduce((n, l) => n + l.length, 0)} choices)`);
