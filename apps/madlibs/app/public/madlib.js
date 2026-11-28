// Parsing and filling mad lib templates. Shared by the browser and the server.

const TOKEN = /\{([^{}:]+)(?::([\w-]+))?\}/g;

// Returns the list of blanks a story needs, in order of first appearance.
// Each blank: { type, key }. A keyed blank appears once no matter how often it is reused.
export function blanksFor(story) {
  const blanks = [];
  const seen = new Set();
  const text = story.title + "\n" + story.text;
  let i = 0;
  for (const m of text.matchAll(TOKEN)) {
    const type = m[1].trim();
    const key = m[2] ? `k:${m[2]}` : `n:${i++}`;
    if (seen.has(key)) continue;
    seen.add(key);
    blanks.push({ type, key });
  }
  return blanks;
}

// Fills the title and text. words[i] answers blanksFor(story)[i].
// mark(word) wraps each filled word (the browser uses it to highlight).
export function fill(story, words, mark = (w) => w) {
  const blanks = blanksFor(story);
  const byKey = new Map(blanks.map((b, idx) => [b.key, words[idx] ?? ""]));
  // Title and text share one counter so unkeyed blanks line up with blanksFor().
  let n = 0;
  const run = (s) =>
    s.replace(TOKEN, (_, type, key) => {
      const k = key ? `k:${key}` : `n:${n++}`;
      return mark(String(byKey.get(k) ?? ""));
    });
  const title = run(story.title);
  const text = run(story.text);
  return { title, text };
}

// Cleans one user word: trims, drops control characters and braces, caps length.
export function cleanWord(w) {
  return String(w ?? "")
    .replace(/[\u0000-\u001f\u007f{}<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

// Length buckets used by the picker.
export const LENGTHS = [
  { id: "quick", label: "Quick", max: 8 },
  { id: "medium", label: "Medium", max: 14 },
  { id: "long", label: "Long", max: 20 },
  { id: "epic", label: "Epic", max: Infinity },
];

export function lengthOf(n) {
  return LENGTHS.find((l) => n <= l.max);
}

// Title with blanks shown as underscores, for the picker.
export function blankTitle(story) {
  return story.title.replace(TOKEN, "____");
}
