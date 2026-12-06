// Mad libs: static site plus a text-to-speech API backed by Piper. No npm dependencies.
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { readFile, readdir, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, normalize } from "node:path";
import { STORIES } from "./public/stories.js";
import { blanksFor, fill, cleanWord } from "./public/madlib.js";
import { CHARACTERS, characterLines } from "./public/characters.js";
import { applyEffect } from "./effects.js";

const PUBLIC = join(import.meta.dirname, "public");
const PIPER_BIN = process.env.PIPER_BIN || "/opt/piper/piper";
const VOICES_DIR = process.env.VOICES_DIR || "/opt/voices";
const MAX_JOBS = Number(process.env.MAX_JOBS || 2); // Piper runs at once
const MAX_QUEUE = 8; // requests waiting beyond that get a 503
const JOB_TIMEOUT_MS = 120_000;
const SPEEDS = { slow: 1.25, normal: 1.0, fast: 0.8 }; // Piper length_scale
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };

// Voices: the catalog entries whose model is actually present in VOICES_DIR.
const catalog = JSON.parse(await readFile(join(import.meta.dirname, "voices.json"), "utf8"));
const VOICES = [];
for (const v of catalog) {
  try {
    const model = join(VOICES_DIR, `${v.id}.onnx`);
    await access(model);
    const cfg = JSON.parse(await readFile(`${model}.json`, "utf8"));
    VOICES.push({ ...v, model, sampleRate: cfg.audio?.sample_rate || 22050 });
  } catch {
    console.warn(`voice ${v.id} not found in ${VOICES_DIR}; skipping`);
  }
}
// Characters whose base voice is installed. Ids are prefixed so they can't clash with voice ids.
const CHARS = CHARACTERS.filter((c) => VOICES.some((v) => v.id === c.base)).map((c) => ({ ...c, id: `char:${c.id}`, voice: VOICES.find((v) => v.id === c.base) }));
console.log(`voices: ${VOICES.map((v) => v.label).join(", ") || "none"}; characters: ${CHARS.map((c) => c.label).join(", ") || "none"}`);
// Cache busting: Cloudflare caches .js and .css at the edge when the origin sends no cache headers,
// so new stories didn't show up after a deploy. Assets are served under /v/<hash of public files>/,
// which changes whenever any file changes. index.html itself is never cached.
const hash = createHash("sha1");
for (const f of (await readdir(PUBLIC)).sort()) hash.update(f).update(await readFile(join(PUBLIC, f)));
const VERSION = hash.digest("hex").slice(0, 10);
const INDEX = (await readFile(join(PUBLIC, "index.html"), "utf8")).replace(/(href|src)="\/(style\.css|app\.js)"/g, `$1="/v/${VERSION}/$2"`);
const STORY_BY_ID = new Map(STORIES.map((s) => [s.id, s]));

// ---------- Piper ----------

let running = 0;
const waiting = [];
function withSlot(fn) {
  return new Promise((resolve, reject) => {
    const go = () => {
      running++;
      fn().then(resolve, reject).finally(() => {
        running--;
        waiting.shift()?.();
      });
    };
    if (running < MAX_JOBS) go();
    else if (waiting.length < MAX_QUEUE) waiting.push(go);
    else reject(Object.assign(new Error("busy"), { status: 503 }));
  });
}

// Each line of text becomes one utterance; Piper streams raw 16-bit mono PCM.
function synthesize(voice, lines, lengthScale, effect) {
  return withSlot(
    () =>
      new Promise((resolve, reject) => {
        const p = spawn(PIPER_BIN, ["--model", voice.model, "--output_raw", "--length_scale", String(lengthScale), "--sentence_silence", "0.35", "--quiet"]);
        const chunks = [];
        let err = "";
        const timer = setTimeout(() => p.kill("SIGKILL"), JOB_TIMEOUT_MS);
        p.stdout.on("data", (c) => chunks.push(c));
        p.stderr.on("data", (c) => (err = (err + c).slice(-2000)));
        p.on("error", (e) => (clearTimeout(timer), reject(e)));
        p.on("close", (code) => {
          clearTimeout(timer);
          if (code !== 0) return reject(new Error(`piper exited ${code}: ${err}`));
          resolve(wav(applyEffect(effect, Buffer.concat(chunks), voice.sampleRate), voice.sampleRate));
        });
        p.stdin.end(lines.map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n") + "\n");
      })
  );
}

function wav(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

// ---------- HTTP ----------

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req, limit = 16_384) {
  let size = 0;
  const parts = [];
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw Object.assign(new Error("too large"), { status: 413 });
    parts.push(c);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString("utf8"));
  } catch {
    throw Object.assign(new Error("bad json"), { status: 400 });
  }
}

function sendWav(res, buf) {
  res.writeHead(200, { "content-type": "audio/wav", "content-length": buf.length, "cache-control": "no-store" });
  res.end(buf);
}

const previews = new Map(); // voice id -> wav, built on first request

async function handleApi(req, res, url) {
  if (url.pathname === "/api/health") return json(res, 200, { ok: true, voices: VOICES.length });

  if (url.pathname === "/api/voices") {
    return json(res, 200, {
      voices: VOICES.map(({ id, label, accent, voice }) => ({ id, label, accent, voice })),
      characters: CHARS.map(({ id, label, blurb }) => ({ id, label, blurb })),
    });
  }

  if (url.pathname === "/api/preview" && req.method === "GET") {
    const id = url.searchParams.get("voice");
    const ch = CHARS.find((c) => c.id === id);
    const voice = ch?.voice || VOICES.find((v) => v.id === id);
    if (!voice) return json(res, 404, { error: "unknown voice" });
    if (!previews.has(id)) {
      const line = ch ? ch.intro.replace("{title}", "your story") : `Hi, I'm ${voice.label}. Give me your silliest words, and I will read your story out loud.`;
      previews.set(id, await synthesize(voice, [line], ch?.pace || 1, ch?.effect));
    }
    return sendWav(res, previews.get(id));
  }

  if (url.pathname === "/api/speak" && req.method === "POST") {
    const body = await readJson(req);
    const story = STORY_BY_ID.get(body.id);
    if (!story) return json(res, 404, { error: "unknown story" });
    const ch = CHARS.find((c) => c.id === body.voice);
    const voice = ch?.voice || VOICES.find((v) => v.id === body.voice) || VOICES[0];
    if (!voice) return json(res, 503, { error: "no voices installed" });
    const blanks = blanksFor(story);
    const words = Array.isArray(body.words) ? body.words.slice(0, blanks.length).map(cleanWord) : [];
    if (words.length !== blanks.length || words.some((w) => !w)) return json(res, 400, { error: "fill in every blank" });
    const { title, text } = fill(story, words);
    const lines = characterLines(ch, title, text);
    const buf = await synthesize(voice, lines, (SPEEDS[body.speed] || 1) * (ch?.pace || 1), ch?.effect);
    return sendWav(res, buf);
  }

  return json(res, 404, { error: "not found" });
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "content-type": TYPES[".html"], "cache-control": "no-cache" });
      return res.end(INDEX);
    }
    const versioned = url.pathname.match(/^\/v\/[\w]+(\/.*)$/);
    const rel = normalize(versioned ? versioned[1] : url.pathname).replace(/^(\.\.[/\\])+/, "");
    const body = await readFile(join(PUBLIC, rel));
    res.writeHead(200, {
      "content-type": TYPES[extname(rel)] || "application/octet-stream",
      "cache-control": versioned ? "public, max-age=31536000, immutable" : "no-cache",
    });
    res.end(body);
  } catch (e) {
    if (res.headersSent) return res.destroy();
    if (url.pathname.startsWith("/api/")) {
      if (!e.status) console.error(e);
      return json(res, e.status || 500, { error: e.status === 503 ? "The narrators are busy. Try again in a minute." : e.status ? e.message : "audio failed" });
    }
    res.writeHead(404).end("Not found");
  }
}).listen(3000, () => console.log("listening on 3000"));
