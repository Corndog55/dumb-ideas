// Judges typed guesses: "right", "close" or "wrong".

const words = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
const FILLER = /^(is|it|its|a|an|the)$/;

// Drops filler at the start ("is it a..."), spaces, and a final s.
export function normalize(s) {
  const w = words(s);
  while (w.length > 1 && FILLER.test(w[0])) w.shift();
  const t = w.join("");
  return t.length > 3 ? t.replace(/s$/, "") : t;
}

function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

export function judge(guess, word) {
  const g = normalize(guess);
  if (!g) return "wrong";
  let best = "wrong";
  for (const option of word.split("|")) {
    const w = normalize(option);
    const d = distance(g, w);
    // One typo is forgiven in longer words. In short ones it could be a different word (mouse, moose).
    if (d === 0 || (d === 1 && w.length >= 7)) return "right";
    const parts = words(option);
    if ((d === 1 && w.length >= 4) || (d === 2 && w.length >= 7)) best = "close";
    if (parts.length > 1 && words(guess).some((x) => x.length > 3 && parts.includes(x))) best = "close";
  }
  return best;
}
