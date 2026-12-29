// Checks apps/fridge/app/words.js. CI runs it; run it locally with: node apps/fridge/check-words.mjs
import { PACKS } from "./app/words.js";
import { judge, normalize } from "./app/guess.js";

const errors = [];
const seen = new Map();
for (const p of PACKS) {
  if (!/^[a-z]+$/.test(p.id) || !p.emoji || !p.name) errors.push(`${p.id}: needs an id, emoji and name`);
  if (p.words.length < 30) errors.push(`${p.id}: has ${p.words.length} words; a pack needs at least 30`);
  for (const w of p.words) {
    const parts = w.split("|");
    if (parts.some((x) => !normalize(x) || x !== x.trim())) errors.push(`${p.id}: "${w}" has an empty or padded part`);
    if (parts[0].length > 34) errors.push(`${p.id}: "${parts[0]}" is too long for the TV`);
    const key = normalize(parts[0]);
    if (seen.has(key)) errors.push(`${p.id}: "${parts[0]}" is already in ${seen.get(key)}`);
    seen.set(key, p.id);
  }
}

// How typed guesses are judged.
for (const [guess, word, want] of [
  ["The Couch!", "couch|sofa", "right"], ["sofa", "couch|sofa", "right"], ["tacos", "taco", "right"], ["pinata", "piñata", "right"],
  ["girafe", "giraffe", "right"], ["hotdog", "hot dog", "right"], ["is it a pizza", "pizza", "right"], ["mouse", "moose", "close"],
  ["fire", "fire hydrant", "close"], ["banana", "taco", "wrong"], ["a", "taco", "wrong"], ["", "taco", "wrong"],
]) {
  const got = judge(guess, word);
  if (got !== want) errors.push(`judge("${guess}", "${word}") is ${got}, expected ${want}`);
}

if (errors.length) {
  console.error(errors.map((e) => `x ${e}`).join("\n"));
  process.exit(1);
}
console.log(`ok: ${PACKS.length} packs, ${seen.size} words`);
