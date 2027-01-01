// Fridge Worthy: a drawing and guessing party game. Static site, a small JSON API for actions, and one
// WebSocket per screen that pushes the game and carries the drawing live. Data is one JSON file in DATA_DIR.
// Profiles come from profiles.js (a pinned copy of shared/profiles/v2; don't edit it here).
import { createServer } from "node:http";
import { readFile, readdir, writeFile, rename, mkdir } from "node:fs/promises";
import { createHash, randomInt } from "node:crypto";
import { extname, join, normalize as normalizePath } from "node:path";
import QRCode from "qrcode";
import { WebSocketServer } from "ws";
import { createProfiles } from "./profiles.js";
import { judge } from "./guess.js";
import { PACKS } from "./words.js";

const PUBLIC = join(import.meta.dirname, "public");
const DATA_DIR = process.env.DATA_DIR || join(import.meta.dirname, "data");
const DATA_FILE = join(DATA_DIR, "fridge.json");
const PORT = Number(process.env.PORT) || 3000;
const SPEED = Number(process.env.SPEED) || 1; // tests run the clocks faster
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ"; // game codes: 4 letters, no I/L/O
const MAX_GAMES = 2000;
const MAX_MEMBERS = 40;
const MAX_SCREENS = 150; // open connections per game
const KEEP_DAYS = 14;
const secs = (n) => (n * 1000) / SPEED;
const ANSWER_MS = secs(12); // the front of the line has this long to answer
const REVEAL_MS = secs(12);
const AWAY_MS = secs(20); // disconnected this long counts as gone (phones drop off whenever they lock)
const LOCKOUT_MS = secs(3); // after a miss, before buzzing again
const RETYPE_MS = secs(1); // after a typed miss, so nobody can machine-gun guesses
const LAST_GUESSES = 3; // how many people already in line still get to answer once time is up
const TURNS = [1, 2, 3];
const SECONDS = [60, 90, 120];
const PICK_SECONDS = [10, 20, 30, 60]; // how long the artist has to choose a word
const DEFAULT_PICK = 20;

const COLORS = 12; // pen colors in public/board.js; 0 is the paper, which is the eraser
const SIZES = 3;
const MAX_INK = 40_000; // numbers per drawing; several minutes of nonstop scribbling

// ---------- storage ----------

let data;
try {
  data = JSON.parse(await readFile(DATA_FILE, "utf8"));
} catch (e) {
  if (e.code !== "ENOENT") throw e; // a corrupt file should stop the app, not be overwritten
  data = { version: 1, profiles: {}, games: {}, seen: {} };
}

let writing = Promise.resolve();
let queued = null;
function save() {
  // One write at a time, and calls made while one is waiting share it. Written to a temp file, then
  // renamed, so a crash never leaves half a file.
  queued ??= writing.then(async () => {
    queued = null;
    await mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.tmp`;
    await writeFile(tmp, JSON.stringify(data));
    await rename(tmp, DATA_FILE);
  });
  writing = queued.catch((e) => console.error("save failed", e));
  return queued;
}

// Old games (and their drawings) are dropped at startup so the file doesn't grow forever.
const cutoff = Date.now() - KEEP_DAYS * 86400_000;
for (const [code, g] of Object.entries(data.games)) {
  if (Date.parse(g.created) < cutoff) delete data.games[code];
}

// Typed games no longer have a line, so empty one left by a version that did.
for (const g of Object.values(data.games)) if (g.answerBy === "type") g.queue = [];

const profiles = createProfiles({ data, save });

// A fingerprint of the page's files. It goes into index.html and into the first message on every
// connection, so a page left open across a deploy can tell it is out of date and reload.
const buildHash = createHash("sha256");
for (const f of (await readdir(PUBLIC)).sort()) buildHash.update(await readFile(join(PUBLIC, f)));
buildHash.update(await readFile(import.meta.filename)); // it changes how scripts are served, below
const BUILD = buildHash.digest("hex").slice(0, 12);

// ---------- game rules ----------
//
// A game: { code, hostId, created, phase, members: [profileId], scores: { id: n }, drawn: { id: n },
//   turnsEach, seconds, pickSeconds, answerBy: "voice" | "type", packs: [packId],
//   ("voice": buzz to get in line, the artist judges. "type": everyone guesses at once, the server judges.)
//   turn, drawerId, choices: [word], word, startedAt, endsAt,
//   queue: [profileId], frontEndsAt, log: [{ id, how, text }],
//   turns: [{ drawerId, word, ink: [stroke], winnerId, points }] }   the last one is the current drawing
// phase: lobby -> pick -> draw -> reveal -> pick ... -> done -> lobby (play again)
// A stroke: { c: color, w: size, p: [x, y, x, y, ...] } on a 1000 x 1000 page, or { x: 1 } for "clear".

const fail = (status, msg) => Object.assign(new Error(msg), { status });

function newCode() {
  for (let i = 0; i < 100; i++) {
    let c = "";
    for (let j = 0; j < 4; j++) c += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
    if (!data.games[c]) return c;
  }
  throw fail(503, "Couldn't make a game code. Try again.");
}

function getGame(code) {
  const g = data.games[String(code).toUpperCase()];
  if (!g) throw fail(404, "No game with that code");
  return g;
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const shown = (word) => word.split("|")[0];
const wordKey = (word) => createHash("sha256").update(shown(word)).digest("base64url").slice(0, 8);
const current = (g) => g.turns.at(-1);

// Three words from the chosen packs: ones nobody here has seen first, then the ones seen longest ago.
function drawWords(g) {
  const lastSeen = (w) => Math.max(0, ...g.members.map((id) => data.seen[id]?.[wordKey(w)] ?? 0));
  const used = new Set([...g.turns.map((t) => t.word), ...g.choices]);
  return shuffle(PACKS.filter((p) => g.packs.includes(p.id)).flatMap((p) => p.words))
    .map((w) => ({ w, at: used.has(w) ? Infinity : lastSeen(w) }))
    .sort((a, b) => (a.at === b.at ? 0 : a.at - b.at))
    .slice(0, 3)
    .map((x) => x.w);
}

function clearTurn(g) {
  Object.assign(g, { choices: [], word: null, startedAt: 0, endsAt: 0, queue: [], frontEndsAt: 0, log: [], lockout: {} });
}

// Final scores are kept apart from the members, so they still show everyone after people leave.
function finish(g) {
  clearTurn(g);
  g.phase = "done";
  g.drawerId = null;
  g.final = g.members.map((id) => ({ id, score: g.scores[id] }));
}

// Moves on to whoever has drawn the least and is still here.
function nextTurn(g) {
  const left = g.members.filter((id) => g.drawn[id] < g.turnsEach && !away(g, id));
  if (!left.length || g.members.length < 2) return finish(g);
  clearTurn(g);
  g.drawerId = left.reduce((a, b) => (g.drawn[b] < g.drawn[a] ? b : a));
  g.drawn[g.drawerId]++;
  g.turn++;
  g.phase = "pick";
  g.choices = drawWords(g);
  g.endsAt = Date.now() + secs(g.pickSeconds ?? DEFAULT_PICK);
}

function startDrawing(g, word) {
  g.word = word;
  g.phase = "draw";
  g.startedAt = Date.now();
  g.endsAt = g.startedAt + secs(g.seconds);
  g.turns.push({ drawerId: g.drawerId, word, ink: [], winnerId: null, points: 0 });
  for (const id of g.members) (data.seen[id] ??= {})[wordKey(word)] = Date.now();
}

function endTurn(g, winnerId = null) {
  const t = current(g);
  if (winnerId) {
    // 100 points for an instant answer, sliding to 50 at the buzzer. The artist gets 50.
    const left = Math.max(0, Math.min(1, (g.endsAt - Date.now()) / (g.endsAt - g.startedAt)));
    t.winnerId = winnerId;
    t.points = 50 + Math.round(left * 10) * 5;
    g.scores[winnerId] += t.points;
    if (g.drawerId in g.scores) g.scores[g.drawerId] += 50;
  }
  g.phase = "reveal";
  g.queue = [];
  g.frontEndsAt = 0;
  g.endsAt = Date.now() + REVEAL_MS;
}

const armFront = (g) => (g.frontEndsAt = g.queue.length ? Date.now() + ANSWER_MS : 0);

function miss(g, id, how, text, wait) {
  g.log.push({ id, how, text });
  g.log = g.log.slice(-6);
  g.lockout[id] = Date.now() + wait;
}

// The person at the front missed, passed, or ran out of time. The next one is up.
function dropFront(g, how) {
  miss(g, g.queue.shift(), how, "", LOCKOUT_MS);
  armFront(g);
}

function leaveQueue(g, id) {
  const i = g.queue.indexOf(id);
  if (i < 0) return;
  g.queue.splice(i, 1);
  if (i === 0) armFront(g);
}

function backToLobby(g) {
  clearTurn(g);
  Object.assign(g, { phase: "lobby", turn: 0, drawerId: null, turns: [], scores: {}, drawn: {} });
  for (const id of g.members) g.scores[id] = g.drawn[id] = 0;
}

function addMember(g, id) {
  if (g.members.includes(id)) return;
  if (g.members.length >= MAX_MEMBERS) throw fail(400, "This game is full");
  // Someone who shows up late gets as many turns as everyone else has left.
  g.drawn[id] = g.members.length ? Math.min(...g.members.map((m) => g.drawn[m])) : 0;
  g.scores[id] = 0;
  g.members.push(id);
}

function removeMember(g, id) {
  g.members = g.members.filter((m) => m !== id);
  delete g.scores[id];
  delete g.drawn[id];
  if (!g.members.length) {
    delete data.games[g.code];
    return;
  }
  leaveQueue(g, id);
  if (g.hostId === id) g.hostId = g.members.find((m) => !away(g, m)) ?? g.members[0];
  if (g.drawerId === id && g.phase === "pick") nextTurn(g);
  else if (g.drawerId === id && g.phase === "draw") endTurn(g);
}

// Runs a game's clocks. Returns true when something changed.
function advance(g) {
  const now = Date.now();
  if (g.phase === "pick") {
    if (away(g, g.drawerId)) nextTurn(g);
    else if (now >= g.endsAt) startDrawing(g, g.choices[0]);
    else return false;
    return true;
  }
  if (g.phase === "draw") {
    let changed = false;
    if (g.queue.length && now >= g.frontEndsAt) {
      dropFront(g, "slow");
      changed = true;
    }
    if (now >= g.endsAt && g.queue.length > LAST_GUESSES) {
      g.queue.length = LAST_GUESSES;
      changed = true;
    }
    // People already in line when time runs out still get their guess.
    if ((now >= g.endsAt && !g.queue.length) || away(g, g.drawerId)) {
      endTurn(g);
      changed = true;
    }
    return changed;
  }
  if (g.phase === "reveal" && now >= g.endsAt) {
    nextTurn(g);
    return true;
  }
  return false;
}

// ---------- open screens ----------

const rooms = new Map(); // code -> { since, conns: Set({ ws, id, tv }), left: Map(id -> time), last: string }

function room(code) {
  if (!rooms.has(code)) rooms.set(code, { since: Date.now(), conns: new Set(), left: new Map(), last: "" });
  return rooms.get(code);
}

function here(g, id) {
  for (const c of rooms.get(g.code)?.conns ?? []) if (c.id === id && !c.tv) return true;
  return false;
}

function away(g, id) {
  if (here(g, id)) return false;
  const r = rooms.get(g.code);
  return Boolean(r) && Date.now() - (r.left.get(id) ?? r.since) > AWAY_MS;
}

const tell = (c, msg) => c.ws.readyState === 1 && c.ws.send(typeof msg === "string" ? msg : JSON.stringify(msg));

function push(g) {
  const r = rooms.get(g.code);
  if (!r) return;
  r.last = flags(g);
  for (const c of r.conns) tell(c, { t: "game", g: c.tv ? screen(g) : view(g, c.id) });
}

// Who is connected, and which hints are out: these change on their own, without anyone doing anything.
const flags = (g) => `${g.members.map((id) => (here(g, id) ? 1 : 0)).join("")} ${hostAway(g)} ${g.phase === "draw" ? hintCount(g) : ""}`;
const hostAway = (g) => away(g, g.hostId);

setInterval(() => {
  for (const [code, r] of rooms) {
    const g = data.games[code];
    if (!g) {
      for (const c of r.conns) c.ws.close(4004, "gone");
      rooms.delete(code);
      continue;
    }
    if (!r.conns.size) {
      // Nobody is watching, so the clocks stop. They pick up when someone comes back.
      rooms.delete(code);
      continue;
    }
    const changed = advance(g);
    if (changed) save().catch(() => {});
    if (changed || flags(g) !== r.last) push(g);
  }
}, 200);

// ---------- views ----------

const person = (id) => ({ id, name: profiles.name(id), avatar: profiles.avatar(id) });

function hintCount(g) {
  const letters = shown(g.word).replace(/[^\p{L}\p{N}]/gu, "").length;
  const part = (Date.now() - g.startedAt) / (g.endsAt - g.startedAt);
  return (part >= 0.5 && letters >= 4 ? 1 : 0) + (part >= 0.75 && letters >= 7 ? 1 : 0);
}

// The word as blanks: "_" for a hidden letter. Hints open the first letter, then one from the middle.
function mask(g) {
  const chars = [...shown(g.word)];
  const spots = chars.flatMap((ch, i) => (/[\p{L}\p{N}]/u.test(ch) ? [i] : []));
  const open = [spots[0], spots[Math.floor(spots.length / 2)]].slice(0, hintCount(g));
  // Periods stay out: "_._." could only be E.T.
  return chars.map((ch, i) => (spots.includes(i) && !open.includes(i) ? "_" : ch === "." ? "" : ch)).join("");
}

// Everything that is safe for anyone with the code to see. The word is in it only once the turn is over.
function screen(g) {
  const now = Date.now();
  const out = {
    code: g.code, phase: g.phase, host: person(g.hostId),
    people: g.members.map((id) => ({ ...person(id), score: g.scores[id], here: here(g, id) })),
    turnsEach: g.turnsEach, seconds: g.seconds, pickSeconds: g.pickSeconds ?? DEFAULT_PICK, answerBy: g.answerBy, packs: g.packs,
  };
  if (g.phase === "done" && g.final) out.people = g.final.map((f) => ({ ...person(f.id), score: f.score, here: here(g, f.id) }));
  if (g.phase === "lobby" || g.phase === "done") return out;
  out.turn = g.turn;
  out.turns = g.turn + g.members.reduce((n, id) => n + Math.max(0, g.turnsEach - g.drawn[id]), 0);
  out.drawer = person(g.drawerId);
  out.ms = g.endsAt - now;
  if (g.phase === "draw") {
    out.mask = mask(g);
    out.queue = g.queue.map(person);
    out.frontMs = g.queue.length ? g.frontEndsAt - now : 0;
    out.frontOf = ANSWER_MS;
    out.log = g.log.map((l) => ({ ...person(l.id), how: l.how, text: l.text }));
  }
  if (g.phase === "reveal") {
    const t = current(g);
    Object.assign(out, { word: shown(t.word), winner: t.winnerId && person(t.winnerId), points: t.points });
  }
  return out;
}

function view(g, me) {
  if (!g.members.includes(me)) return { code: g.code, phase: g.phase, host: person(g.hostId), joined: false, count: g.members.length };
  const out = { ...screen(g), joined: true, isHost: g.hostId === me, hostAway: g.hostId !== me && hostAway(g), drawing: g.drawerId === me };
  if (out.drawing && g.phase === "pick") out.choices = g.choices.map(shown);
  if (out.drawing && g.phase === "draw") out.word = shown(g.word);
  if (g.phase === "draw") out.lockMs = Math.max(0, (g.lockout[me] ?? 0) - Date.now());
  return out;
}

const gallery = (g) => (g.phase === "done" ? g.turns : g.turns.slice(0, g.phase === "reveal" ? undefined : -1))
  .filter((t) => t.ink.length)
  .map((t) => ({ by: profiles.name(t.drawerId), word: shown(t.word), winner: t.winnerId && profiles.name(t.winnerId), ink: t.ink }));

// ---------- live drawing ----------

const inkSize = (ink) => ink.reduce((n, s) => n + (s.p?.length ?? 1), 0);
const goodPoints = (p) => Array.isArray(p) && p.length >= 2 && p.length % 2 === 0 && p.every((n) => Number.isInteger(n) && n >= -50 && n <= 1050);
const goodPen = (s) => Number.isInteger(s.c) && s.c >= 0 && s.c < COLORS && Number.isInteger(s.w) && s.w >= 0 && s.w < SIZES;

// Applies one drawing message: b(egin), m(ore), u(ndo), x (clear), all (the artist's whole page, sent
// after a dropped connection). Returns what to pass on to the other screens, or null to ignore it.
function drawInk(t, m) {
  t.size ??= inkSize(t.ink);
  if (m.o === "all") {
    if (!Array.isArray(m.ink) || !m.ink.every((s) => s && (s.x === 1 || (goodPen(s) && goodPoints(s.p)))) || inkSize(m.ink) > MAX_INK) return null;
    t.ink = m.ink.map((s) => (s.x ? { x: 1 } : { c: s.c, w: s.w, p: s.p }));
    t.size = inkSize(t.ink);
    return { t: "ink", ink: t.ink };
  }
  if (m.o === "u") {
    const s = t.ink.pop();
    if (!s) return null;
    t.size -= s.p?.length ?? 1;
    return { t: "d", o: "u" };
  }
  if (m.o === "x") {
    t.ink.push({ x: 1 });
    t.size++;
    return { t: "d", o: "x" };
  }
  if (!goodPoints(m.p) || t.size + m.p.length > MAX_INK) return null;
  if (m.o === "b" && goodPen(m)) {
    t.ink.push({ c: m.c, w: m.w, p: m.p });
    t.size += m.p.length;
    return { t: "d", o: "b", c: m.c, w: m.w, p: m.p };
  }
  const last = t.ink.at(-1);
  if (m.o === "m" && last?.p) {
    last.p.push(...m.p);
    t.size += m.p.length;
    return { t: "d", o: "m", p: m.p };
  }
  return null;
}

const wss = new WebSocketServer({ noServer: true, maxPayload: 512 * 1024 });

function connect(ws, code, id, tv) {
  const g = data.games[code];
  if (!g) return ws.close(4004, "No game with that code");
  if (!tv && !id) return ws.close(4001, "Pick a name first");
  const r = room(code);
  if (r.conns.size >= MAX_SCREENS) return ws.close(4008, "Too many screens");
  const c = { ws, id, tv };
  r.conns.add(c);
  tell(c, { t: "hi", build: BUILD });
  const t = g.phase === "draw" || g.phase === "reveal" ? current(g) : null;
  tell(c, { t: "ink", turn: g.turn, ink: t?.ink ?? [] });
  push(g);

  ws.on("message", (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (m?.t === "ping") return tell(c, { t: "pong" });
    if (m?.t !== "d" || g.phase !== "draw" || g.drawerId !== c.id || c.tv || m.turn !== g.turn) return;
    const out = drawInk(current(g), m);
    if (!out) return;
    if (out.t === "ink") out.turn = g.turn;
    const text = JSON.stringify(out);
    for (const o of r.conns) if (o !== c) tell(o, text);
  });
  ws.on("close", () => {
    r.conns.delete(c);
    if (id && !tv && !here(g, id)) r.left.set(id, Date.now());
  });
  ws.on("error", () => {});
}

// ---------- HTTP ----------

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

async function readJson(req, limit = 4096) {
  let size = 0;
  const parts = [];
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw fail(413, "too large");
    parts.push(c);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(parts).toString("utf8") || "{}");
  } catch {
    throw fail(400, "bad json");
  }
  if (!body || typeof body !== "object") throw fail(400, "bad json");
  return body;
}

function applySettings(g, b) {
  const pick = (key, list) => {
    if (!(key in b)) return;
    if (!list.includes(b[key])) throw fail(400, "Pick one from the list");
    g[key] = b[key];
  };
  pick("turnsEach", TURNS);
  pick("seconds", SECONDS);
  pick("pickSeconds", PICK_SECONDS);
  pick("answerBy", ["voice", "type"]);
  // Sent as what to turn on or off, so quick taps in a row can't undo each other.
  const on = new Set(g.packs);
  for (const id of Array.isArray(b.off) ? b.off : []) on.delete(id);
  for (const id of Array.isArray(b.on) ? b.on : []) on.add(id);
  g.packs = PACKS.map((p) => p.id).filter((id) => on.has(id));
}

async function handleApi(req, res, url) {
  const path = url.pathname;
  const method = req.method;
  if (path === "/api/health") return json(res, 200, { ok: true });
  if (await profiles.handle(req, res, url)) {
    // A new name or picture shows up on every open screen right away.
    const id = method === "PUT" && profiles.current(req)?.id;
    if (id) for (const code of rooms.keys()) if (data.games[code]?.members.includes(id)) push(data.games[code]);
    return;
  }

  if (path === "/api/options" && method === "GET") {
    return json(res, 200, { packs: PACKS.map(({ id, emoji, name }) => ({ id, emoji, name })), turnsEach: TURNS, seconds: SECONDS, pickSeconds: PICK_SECONDS });
  }

  // Join link as a QR code. Built from the code only, so it can't be pointed elsewhere.
  if (path === "/api/qr" && method === "GET") {
    const code = String(url.searchParams.get("code") || "").toUpperCase();
    if (!/^[A-Z]{4}$/.test(code)) throw fail(400, "bad code");
    const host = String(req.headers.host || "").replace(/[^a-z0-9.:-]/gi, "");
    const proto = /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https";
    const svg = await QRCode.toString(`${proto}://${host}/#/g/${code}`, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
    res.writeHead(200, { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" });
    return res.end(svg);
  }

  // Finished drawings, for the TV and for phones at the end. Never the one being guessed.
  const gm = path.match(/^\/api\/gallery\/([A-Za-z]{4})$/);
  if (gm && method === "GET") return json(res, 200, { drawings: gallery(getGame(gm[1])) });

  const me = profiles.current(req)?.id;
  if (!me) throw fail(401, "Pick a name first");

  if (path === "/api/games" && method === "GET") {
    const mine = Object.values(data.games)
      .filter((g) => g.members.includes(me))
      .sort((a, b) => b.created.localeCompare(a.created))
      .slice(0, 5)
      .map((g) => ({ code: g.code, phase: g.phase, created: g.created, people: g.members.filter((id) => id !== me).map(profiles.name) }));
    return json(res, 200, { games: mine });
  }

  if (path === "/api/games" && method === "POST") {
    if (Object.keys(data.games).length >= MAX_GAMES) throw fail(503, "Too many games right now");
    const g = { code: newCode(), hostId: me, created: new Date().toISOString(), members: [me], turnsEach: 1, seconds: 90, pickSeconds: DEFAULT_PICK, answerBy: "type", packs: PACKS.map((p) => p.id) };
    backToLobby(g);
    data.games[g.code] = g;
    await save();
    return json(res, 200, { code: g.code });
  }

  const m = path.match(/^\/api\/games\/([A-Za-z]{4})\/([a-z]+)$/);
  if (!m || method !== "POST") return json(res, 404, { error: "not found" });

  // Read the body before touching the game, so each action below runs in one go.
  const b = await readJson(req);
  const g = getGame(m[1]);
  const action = m[2];
  if (action !== "join" && !g.members.includes(me)) throw fail(403, "Join the game first");
  const needHost = () => { if (g.hostId !== me) throw fail(403, "Only the host can do that"); };
  const needPhase = (...ps) => { if (!ps.includes(g.phase)) throw fail(409, "The game has moved on"); };
  // In-turn buttons say which turn they were pressed in, so a late tap can't hit the next one.
  const needTurn = () => { if (b.turn !== g.turn) throw fail(409, "The game has moved on"); };
  const needDrawer = () => { if (g.drawerId !== me) throw fail(403, "Only the artist can do that"); };

  let verdict;
  switch (action) {
    case "join":
      addMember(g, me);
      break;

    case "host": // take over from a host who has gone quiet
      if (g.hostId === me) break;
      if (!hostAway(g)) throw fail(409, `${profiles.name(g.hostId)} is hosting`);
      g.hostId = me;
      break;

    case "leave":
      removeMember(g, me);
      break;

    case "remove":
      needHost();
      if (b.id === me) throw fail(400, "Use Leave game instead");
      if (!g.members.includes(b.id)) throw fail(404, "They already left");
      removeMember(g, b.id);
      break;

    case "settings":
      needHost();
      needPhase("lobby");
      applySettings(g, b);
      break;

    case "start":
      needHost();
      needPhase("lobby");
      if (g.members.length < 2) throw fail(400, "You need at least two people");
      if (!g.packs.length) throw fail(400, "Pick at least one deck of words");
      shuffle(g.members); // the drawing order
      nextTurn(g);
      break;

    case "word":
      needPhase("pick");
      needTurn();
      needDrawer();
      if (!g.choices[b.index]) throw fail(400, "Pick one of the words");
      startDrawing(g, g.choices[b.index]);
      break;

    case "buzz":
      needPhase("draw");
      needTurn();
      if (g.drawerId === me) throw fail(400, "You're drawing this one");
      if (g.answerBy !== "voice") throw fail(409, "No need to buzz. Just type your guess.");
      if (g.queue.includes(me)) break;
      if (Date.now() >= g.endsAt) throw fail(409, "Time's up");
      if ((g.lockout[me] ?? 0) > Date.now()) throw fail(409, "Give it a second");
      g.queue.push(me);
      if (g.queue.length === 1) armFront(g);
      break;

    case "unbuzz":
      needPhase("draw");
      needTurn();
      leaveQueue(g, me);
      break;

    case "judge": { // out loud: the artist says whether the front of the line got it
      needPhase("draw");
      needTurn();
      needDrawer();
      if (g.answerBy !== "voice" || g.queue[0] !== b.id) throw fail(409, "Someone else is up now");
      if (b.right === true) endTurn(g, b.id);
      else dropFront(g, "wrong");
      break;
    }

    case "guess": { // typed: anyone, any time, and the first right one wins. Nothing here waits, so first in is first judged.
      if (g.phase === "reveal" && b.turn === g.turn) {
        const w = current(g).winnerId;
        throw fail(409, w && w !== me ? `Too late! ${profiles.name(w)} got it first` : "Time's up");
      }
      needPhase("draw");
      needTurn();
      if (g.answerBy !== "type") throw fail(409, "Say it out loud when you're up");
      if (g.drawerId === me) throw fail(400, "You're drawing this one");
      const text = String(b.text ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
      if (!text) throw fail(400, "Type a guess first");
      if (Date.now() >= g.endsAt) throw fail(409, "Time's up");
      if ((g.lockout[me] ?? 0) > Date.now()) throw fail(429, "Give it a second");
      verdict = judge(text, g.word);
      if (verdict === "right") endTurn(g, me);
      else miss(g, me, verdict, verdict === "close" ? "" : text, RETYPE_MS); // a near miss would give it away
      break;
    }

    case "skip": // the artist gives up, or the host moves things along
      needPhase("pick", "draw");
      needTurn();
      if (g.drawerId !== me) needHost();
      if (g.phase === "pick") nextTurn(g);
      else endTurn(g);
      break;

    case "next":
      needHost();
      needPhase("reveal");
      needTurn();
      nextTurn(g);
      break;

    case "end": // host stops early
      needHost();
      needPhase("pick", "draw", "reveal");
      if (g.phase === "draw") g.turns.pop();
      if (g.turns.length) finish(g);
      else backToLobby(g);
      break;

    case "again":
      needHost();
      needPhase("done");
      backToLobby(g);
      break;

    default:
      return json(res, 404, { error: "not found" });
  }
  push(g);
  await save();
  return json(res, 200, { ok: true, verdict });
}

const server = createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url, "http://x");
  } catch {
    return void res.writeHead(400).end("Bad request");
  }
  try {
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    const rel = normalizePath(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^(\.\.[/\\])+/, "");
    let body = await readFile(join(PUBLIC, rel));
    if (rel === "/index.html") body = body.toString("utf8").replaceAll("__BUILD__", BUILD);
    // Cloudflare tells browsers to keep scripts for 4 hours, whatever we send. Imports carry the build too,
    // so a page never mixes a new script with an old copy of one it imports.
    if (extname(rel) === ".js") body = body.toString("utf8").replace(/(\bfrom "\.\/[\w-]+\.js)"/g, `$1?v=${BUILD}"`);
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
});

server.on("upgrade", (req, socket, head) => {
  socket.on("error", () => {});
  let url, origin, tv, id;
  try {
    // Browsers always send Origin here, and cookies come along from any site, so only our own pages may connect.
    url = new URL(req.url, "http://x");
    origin = new URL(req.headers.origin).host;
    tv = url.searchParams.has("tv");
    id = tv ? null : profiles.current(req)?.id;
  } catch {
    return socket.destroy();
  }
  if (url.pathname !== "/ws" || origin !== req.headers.host) return socket.destroy();
  wss.handleUpgrade(req, socket, head, (ws) => connect(ws, String(url.searchParams.get("code")).toUpperCase(), id, tv));
});

server.listen(PORT, () => console.log(`listening on ${PORT}`));

// Drawings are saved when a turn changes, so save once more on the way out in case one is under way.
process.on("SIGTERM", () => save().catch(() => {}).finally(() => process.exit(0)));
