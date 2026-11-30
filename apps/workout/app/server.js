// Workout tracker: static site plus a small JSON API. Data is one JSON file in DATA_DIR.
// Optional passcode: set WORKOUT_PASSCODE and every /api call except health needs it.
import { createServer } from "node:http";
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { createHash, timingSafeEqual } from "node:crypto";
import { extname, join, normalize } from "node:path";

const PUBLIC = join(import.meta.dirname, "public");
const DATA_DIR = process.env.DATA_DIR || join(import.meta.dirname, "data");
const DATA_FILE = join(DATA_DIR, "workouts.json");
const PASSCODE = (process.env.WORKOUT_PASSCODE || "").trim();
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json" };

const KINDS = ["dumbbell", "barbell", "bodyweight", "treadmill", "rower"];
const DEFAULT_EXERCISES = [
  ["bench-press", "Bench press", "dumbbell"],
  ["incline-press", "Incline press", "dumbbell"],
  ["squat", "Squat", "barbell"],
  ["deadlift", "Deadlift", "barbell"],
  ["overhead-press", "Overhead press", "barbell"],
  ["bent-over-row", "Bent-over row", "barbell"],
  ["curl", "Curls", "dumbbell"],
  ["shoulder-press", "Shoulder press", "dumbbell"],
  ["lunge", "Lunges", "dumbbell"],
  ["bench-dips", "Bench dips", "bodyweight"],
  ["treadmill", "Treadmill", "treadmill"],
  ["rower", "Rower", "rower"],
].map(([id, name, kind]) => ({ id, name, kind }));

// ---------- storage ----------

let data;
try {
  data = JSON.parse(await readFile(DATA_FILE, "utf8"));
} catch (e) {
  if (e.code !== "ENOENT") throw e; // a corrupt file should stop the app, not be overwritten
  data = { version: 2, exercises: DEFAULT_EXERCISES, routines: [], sessions: [] };
}

let writing = Promise.resolve();
function save() {
  // One write at a time; write a temp file, then rename, so a crash never leaves half a file.
  writing = writing.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.tmp`;
    await writeFile(tmp, JSON.stringify(data));
    await rename(tmp, DATA_FILE);
  });
  return writing;
}

// Version 2 (Cory, 2026-11-30): bench press moves to dumbbells; add incline press and bench dips.
if (!(data.version >= 2)) {
  const has = (id) => data.exercises.some((x) => x.id === id);
  const bench = data.exercises.find((x) => x.id === "bench-press");
  if (bench) bench.kind = "dumbbell";
  if (!has("incline-press")) data.exercises.splice(bench ? data.exercises.indexOf(bench) + 1 : 0, 0, { id: "incline-press", name: "Incline press", kind: "dumbbell" });
  if (!has("bench-dips")) data.exercises.push({ id: "bench-dips", name: "Bench dips", kind: "bodyweight" });
  data.version = 2;
  await save();
}

// ---------- validation ----------

const bad = (msg) => Object.assign(new Error(msg), { status: 400 });
const isId = (s) => typeof s === "string" && /^[a-z0-9-]{1,48}$/.test(s);
const num = (v, min, max) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw bad("number out of range");
  return Math.round(n * 100) / 100;
};
const name = (s) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
  if (!t) throw bad("name required");
  return t;
};

function cleanSet(s) {
  const out = {};
  if (s.weight != null) out.weight = num(s.weight, 0, 1000);
  if (s.reps != null) out.reps = num(s.reps, 0, 500);
  if (s.minutes != null) out.minutes = num(s.minutes, 0, 600);
  if (s.distance != null) out.distance = num(s.distance, 0, 100000);
  if (s.incline != null) out.incline = num(s.incline, 0, 30);
  return out;
}

function cleanSession(id, b) {
  if (!isId(id)) throw bad("bad id");
  if (typeof b?.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(b.date)) throw bad("bad date");
  if (!Array.isArray(b.entries) || b.entries.length > 50) throw bad("bad entries");
  const entries = b.entries.map((e) => {
    if (!isId(e?.exerciseId) || !Array.isArray(e.sets) || e.sets.length > 50) throw bad("bad entry");
    return { exerciseId: e.exerciseId, sets: e.sets.map(cleanSet) };
  });
  return { id, date: b.date, entries };
}

function cleanSetup(b) {
  if (!Array.isArray(b?.exercises) || b.exercises.length > 200) throw bad("bad exercises");
  if (!Array.isArray(b.routines ?? [])) throw bad("bad routines");
  b.routines = (b.routines ?? []).slice(0, 50);
  const exercises = b.exercises.map((x) => {
    if (!isId(x?.id) || !KINDS.includes(x.kind)) throw bad("bad exercise");
    const out = { id: x.id, name: name(x.name), kind: x.kind };
    if (x.hidden) out.hidden = true;
    // The values Cory is currently at; saved with a workout when the card is picked.
    if (x.current && typeof x.current === "object") {
      out.current = cleanSet(x.current);
      if (x.current.sets != null) out.current.sets = num(x.current.sets, 1, 20);
      if (["minutes", "distance"].includes(x.current.mode)) out.current.mode = x.current.mode;
    }
    return out;
  });
  const ids = new Set(exercises.map((x) => x.id));
  const routines = b.routines.map((r) => {
    if (!isId(r?.id) || !Array.isArray(r.exerciseIds) || r.exerciseIds.length > 50) throw bad("bad routine");
    return { id: r.id, name: name(r.name), exerciseIds: r.exerciseIds.filter((x) => ids.has(x)) };
  });
  return { exercises, routines };
}

// ---------- passcode ----------

const hash = (s) => createHash("sha256").update(String(s)).digest();
const failures = new Map(); // ip -> { count, since }
function checkPasscode(req) {
  if (!PASSCODE) return;
  const ip = req.headers["cf-connecting-ip"] || req.socket.remoteAddress;
  const f = failures.get(ip);
  if (f && Date.now() - f.since > 15 * 60_000) failures.delete(ip);
  if ((failures.get(ip)?.count || 0) >= 10) throw Object.assign(new Error("Too many wrong tries. Wait 15 minutes."), { status: 429 });
  if (timingSafeEqual(hash(req.headers["x-passcode"] || ""), hash(PASSCODE))) return;
  const cur = failures.get(ip) || { count: 0, since: Date.now() };
  cur.count++;
  failures.set(ip, cur);
  throw Object.assign(new Error("passcode"), { status: 401 });
}

// ---------- HTTP ----------

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

async function readJson(req, limit = 256_000) {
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
    throw bad("bad json");
  }
}

async function handleApi(req, res, url) {
  const path = url.pathname;
  if (path === "/api/health") return json(res, 200, { ok: true });
  if (path === "/api/auth") return json(res, 200, { required: Boolean(PASSCODE) });
  checkPasscode(req);

  if (path === "/api/data" && req.method === "GET") return json(res, 200, data);

  if (path === "/api/setup" && req.method === "PUT") {
    Object.assign(data, cleanSetup(await readJson(req)));
    await save();
    return json(res, 200, { ok: true });
  }

  const m = path.match(/^\/api\/sessions\/([^/]+)$/);
  if (m && req.method === "PUT") {
    const s = cleanSession(m[1], await readJson(req));
    const i = data.sessions.findIndex((x) => x.id === s.id);
    if (!s.entries.length) {
      if (i >= 0) data.sessions.splice(i, 1); // no exercises left: drop the day
    } else if (i >= 0) data.sessions[i] = s;
    else {
      if (data.sessions.length >= 20_000) throw bad("history is full");
      data.sessions.push(s);
    }
    await save();
    return json(res, 200, { ok: true });
  }
  if (m && req.method === "DELETE") {
    data.sessions = data.sessions.filter((x) => x.id !== m[1]);
    await save();
    return json(res, 200, { ok: true });
  }

  return json(res, 404, { error: "not found" });
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    const rel = normalize(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^(\.\.[/\\])+/, "");
    const body = await readFile(join(PUBLIC, rel));
    res.writeHead(200, { "content-type": TYPES[extname(rel)] || "application/octet-stream", "cache-control": "no-cache" });
    res.end(body);
  } catch (e) {
    if (res.headersSent) return res.destroy();
    if (url.pathname.startsWith("/api/")) {
      if (!e.status) console.error(e);
      return json(res, e.status || 500, { error: e.status ? e.message : "server error" });
    }
    res.writeHead(404).end("Not found");
  }
}).listen(3000, () => console.log(`listening on 3000; passcode ${PASSCODE ? "on" : "off"}`));
