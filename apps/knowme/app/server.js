// How Well Do You Know Me: static site plus a small JSON API. Data is one JSON file in DATA_DIR.
// Profiles come from profiles.js (a pinned copy of shared/profiles/v2; don't edit it here).
import { createServer } from "node:http";
import { readFile, readdir, writeFile, rename, mkdir } from "node:fs/promises";
import { createHash, randomInt, randomUUID } from "node:crypto";
import { extname, join, normalize } from "node:path";
import QRCode from "qrcode";
import { createProfiles } from "./profiles.js";
import { PACKS } from "./questions.js";

const PUBLIC = join(import.meta.dirname, "public");
const DATA_DIR = process.env.DATA_DIR || join(import.meta.dirname, "data");
const DATA_FILE = join(DATA_DIR, "knowme.json");
const PORT = Number(process.env.PORT) || 3000;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json" };

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ"; // game codes: 4 letters, no I/L/O
const MAX_GAMES = 5000;
const MAX_MEMBERS = 40;
const KEEP_DAYS = 90;
const HOST_AWAY_MS = Number(process.env.HOST_AWAY_MS) || 45_000; // then someone else may take over
const COUNTS = [5, 10, 15, 20];

// ---------- storage ----------

let data;
try {
  data = JSON.parse(await readFile(DATA_FILE, "utf8"));
} catch (e) {
  if (e.code !== "ENOENT") throw e; // a corrupt file should stop the app, not be overwritten
  data = { version: 1, profiles: {}, games: {} };
}

let writing = Promise.resolve();
function save() {
  // One write at a time; write a temp file, then rename, so a crash never leaves half a file.
  const run = writing.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.tmp`;
    await writeFile(tmp, JSON.stringify(data));
    await rename(tmp, DATA_FILE);
  });
  writing = run.catch(() => {}); // one failed write must not block every later one
  return run;
}

// Old games are dropped at startup so the file doesn't grow forever.
const cutoff = Date.now() - KEEP_DAYS * 86400_000;
for (const [code, g] of Object.entries(data.games)) {
  if (Date.parse(g.created) < cutoff) delete data.games[code];
}

// Names a question in data.seen: a short hash of its text, so rewording a question makes it new again.
const questionKey = (q) => createHash("sha256").update(q.ask).digest("base64url").slice(0, 8);

// Before seen questions were kept per player, each game kept its own list. Carry those over once.
if (!data.seen) {
  data.seen = {};
  for (const g of Object.values(data.games)) {
    for (const ask of g.used ?? []) {
      const key = questionKey({ ask });
      for (const id of g.members) (data.seen[id] ??= {})[key] = Date.parse(g.created);
    }
    delete g.used;
  }
}

const profiles = createProfiles({ data, save });

// A fingerprint of the page's files. It goes into index.html and onto every game reply, so a page
// left open (or restored by the browser) across a deploy can tell it is out of date and reload.
const buildHash = createHash("sha256");
for (const f of (await readdir(PUBLIC)).sort()) buildHash.update(await readFile(join(PUBLIC, f)));
buildHash.update(await readFile(import.meta.filename)); // it changes how scripts are served, below
const BUILD = buildHash.digest("hex").slice(0, 12);

// ---------- game rules ----------
//
// A game: { code, hostId, created, phase, members: [profileId], couples: [{ id, a, b }],
//   count, packs: [packId], showCards, questions: [{ ask, guess, options | who }], round,
//   answers: [ per round: { profileId: { self, guess } } ] }
// phase: lobby -> play -> show -> reveal -> play ... -> done -> lobby (play again)
// show is optional (showCards): each phone fills with that person's guess, to hold up to their partner.
// self and guess are option indexes. For "who" questions they mean: 0 partner a, 1 partner b, 2 both, 3 neither.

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

// What each player has been asked, across all their games: data.seen[profileId][questionKey] = time.
function markAsked(g) {
  const key = questionKey(g.questions[g.round]);
  for (const id of g.members) (data.seen[id] ??= {})[key] = Date.now();
}

// Picks n questions from the chosen packs: first ones none of these players has been asked (in any
// game), then, once those run out, the ones they were asked longest ago.
function draw(g, n) {
  const current = new Set(g.questions.map(questionKey));
  const lastAsked = (key) => Math.max(0, ...players(g).map((id) => data.seen[id]?.[key] ?? 0));
  return shuffle(PACKS.filter((p) => g.packs.includes(p.id)).flatMap((p) => p.items))
    .map((q) => ({ q, key: questionKey(q) }))
    .filter(({ key }) => !current.has(key))
    .map((x) => ({ ...x, at: lastAsked(x.key) }))
    .sort((a, b) => a.at - b.at)
    .slice(0, n)
    .map((x) => x.q);
}

// When each member's page last checked in. Kept in memory only; after a restart everyone counts as just seen.
const started = Date.now();
const seen = new WeakMap(); // game -> Map(profileId -> time)
function markSeen(g, id) {
  if (!seen.has(g)) seen.set(g, new Map());
  seen.get(g).set(id, Date.now());
}
const lastSeen = (g, id) => seen.get(g)?.get(id) ?? started;
const hostAway = (g) => Date.now() - lastSeen(g, g.hostId) > HOST_AWAY_MS;

const coupleOf = (g, id) => g.couples.find((c) => c.a === id || c.b === id);
const players = (g) => g.couples.flatMap((c) => [c.a, c.b]);
const partnerOf = (c, id) => (c.a === id ? c.b : c.a);
const finishedRounds = (g) => (g.phase === "play" || g.phase === "show" ? g.round : g.phase === "lobby" ? 0 : g.round + 1);

function closeRound(g) {
  g.phase = g.showCards ? "show" : "reveal";
}

function closeIfAllIn(g) {
  if (g.phase === "play" && players(g).every((id) => g.answers[g.round][id])) closeRound(g);
}

// How one couple did in one round. aRight means a guessed b's answer.
function roundResult(g, c, i) {
  const A = g.answers[i]?.[c.a];
  const B = g.answers[i]?.[c.b];
  return { aRight: Boolean(A && B && A.guess === B.self), bRight: Boolean(A && B && B.guess === A.self) };
}

function tally(g, c) {
  let aRight = 0, bRight = 0;
  const rounds = finishedRounds(g);
  for (let i = 0; i < rounds; i++) {
    const r = roundResult(g, c, i);
    aRight += r.aRight;
    bRight += r.bRight;
  }
  return { aRight, bRight, score: aRight + bRight, outOf: rounds * 2 };
}

function backToLobby(g) {
  g.phase = "lobby";
  g.questions = [];
  g.answers = [];
  g.round = 0;
}

// Takes someone out of the game, along with their pairing, so nobody waits for them.
function removeMember(g, id) {
  g.members = g.members.filter((m) => m !== id);
  g.couples = g.couples.filter((c) => c.a !== id && c.b !== id);
  if (!g.members.length) return void delete data.games[g.code];
  // Hand hosting to whoever is most clearly still here, not to someone who closed the page.
  if (g.hostId === id) g.hostId = g.members.reduce((a, b) => (lastSeen(g, b) > lastSeen(g, a) ? b : a));
  if (g.phase !== "lobby" && !g.couples.length) backToLobby(g);
  closeIfAllIn(g);
}

// ---------- views ----------

const person = (id) => ({ id, name: profiles.name(id), avatar: profiles.avatar(id) });
const optionsFor = (q, c) => (q.who ? [profiles.name(c.a), profiles.name(c.b), "Both of us", "Neither of us"] : q.options);

function coupleRound(g, c, i) {
  const q = g.questions[i];
  const opts = optionsFor(q, c);
  const A = g.answers[i]?.[c.a];
  const B = g.answers[i]?.[c.b];
  const side = (guesser, guess, answerer, answer, right) => ({
    guesser: profiles.name(guesser), answerer: profiles.name(answerer),
    guess: guess ? opts[guess.guess] : null, answer: answer ? opts[answer.self] : null, right,
  });
  const r = roundResult(g, c, i);
  return { points: r.aRight + r.bRight, sides: [side(c.a, A, c.b, B, r.aRight), side(c.b, B, c.a, A, r.bRight)] };
}

// Everything that is safe for anyone with the code to see. Answers appear only after a round is revealed.
function screen(g) {
  const paired = new Set(players(g));
  const out = {
    code: g.code, phase: g.phase, host: person(g.hostId), created: g.created, count: g.count, packs: g.packs, showCards: Boolean(g.showCards),
    couples: g.couples.map((c) => ({ id: c.id, a: person(c.a), b: person(c.b), ...tally(g, c) })),
    unpaired: g.members.filter((id) => !paired.has(id)).map(person),
  };
  if (g.phase === "lobby") return out;
  out.round = g.round + 1;
  out.rounds = g.questions.length;
  if (g.phase === "play") {
    out.question = g.questions[g.round].ask;
    out.options = g.questions[g.round].options ?? []; // "who" questions use each couple's names, so phones only
    out.waiting = players(g).filter((id) => !g.answers[g.round][id]).map(person);
    for (const c of out.couples) for (const p of [c.a, c.b]) p.done = Boolean(g.answers[g.round][p.id]);
  } else if (g.phase === "show") {
    out.question = g.questions[g.round].ask; // no answers here: they're on the phones being held up
  } else if (g.phase === "reveal") {
    out.question = g.questions[g.round].ask;
    out.couples.forEach((c, i) => (c.result = coupleRound(g, g.couples[i], g.round)));
  }
  return out;
}

function view(g, me) {
  if (!g.members.includes(me)) return { code: g.code, phase: g.phase, host: person(g.hostId), joined: false, people: g.members.length };
  markSeen(g, me);
  const out = { ...screen(g), joined: true, isHost: g.hostId === me, hostAway: g.hostId !== me && hostAway(g) };
  const c = coupleOf(g, me);
  if (!c) return out;
  const partner = person(partnerOf(c, me));
  out.mine = { coupleId: c.id, partner };
  if (g.phase === "play") {
    const q = g.questions[g.round];
    Object.assign(out.mine, {
      ask: q.ask, guess: q.guess.replaceAll("{n}", partner.name), options: optionsFor(q, c), answered: g.answers[g.round][me] ?? null,
    });
  }
  if (g.phase === "show") {
    const mine = g.answers[g.round][me];
    out.mine.card = mine ? optionsFor(g.questions[g.round], c)[mine.guess] : null;
  }
  if (g.phase === "done") {
    out.mine.recap = g.questions.map((q, i) => ({ question: q.ask, ...coupleRound(g, c, i) }));
  }
  return out;
}

// ---------- HTTP ----------

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store", "x-build": BUILD });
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
  if ("count" in b) {
    if (!COUNTS.includes(b.count)) throw fail(400, "Pick a number of questions from the list");
    g.count = b.count;
  }
  if ("showCards" in b) g.showCards = b.showCards === true;
  // Changes are sent as what to turn on or off, so quick taps in a row can't undo each other.
  // Pages opened before that change send the whole list as packs instead.
  const on = new Set(Array.isArray(b.packs) ? b.packs : g.packs);
  for (const id of Array.isArray(b.off) ? b.off : []) on.delete(id);
  for (const id of Array.isArray(b.on) ? b.on : []) on.add(id);
  g.packs = PACKS.map((p) => p.id).filter((id) => on.has(id));
}

async function handleApi(req, res, url) {
  const path = url.pathname;
  const method = req.method;
  if (path === "/api/health") return json(res, 200, { ok: true });
  if (await profiles.handle(req, res, url)) return;

  if (path === "/api/packs" && method === "GET") {
    return json(res, 200, { packs: PACKS.map(({ id, emoji, name, optIn }) => ({ id, emoji, name, optIn: Boolean(optIn) })), counts: COUNTS });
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

  // Public game screen (for a TV). No sign-in, and never an answer before the reveal.
  const sm = path.match(/^\/api\/screen\/([A-Za-z]{4})$/);
  if (sm && method === "GET") return json(res, 200, screen(getGame(sm[1])));

  const me = profiles.current(req)?.id;
  if (!me) throw fail(401, "Pick a name first");

  if (path === "/api/games" && method === "GET") {
    const mine = Object.values(data.games)
      .filter((g) => g.members.includes(me))
      .sort((a, b) => b.created.localeCompare(a.created))
      .slice(0, 10)
      .map((g) => ({ code: g.code, phase: g.phase, created: g.created, people: g.members.filter((id) => id !== me).map(profiles.name) }));
    return json(res, 200, { games: mine });
  }

  if (path === "/api/games" && method === "POST") {
    if (Object.keys(data.games).length >= MAX_GAMES) throw fail(503, "Too many games right now");
    const g = {
      code: newCode(), hostId: me, created: new Date().toISOString(), phase: "lobby", members: [me], couples: [],
      count: 10, packs: PACKS.filter((p) => !p.optIn).map((p) => p.id), showCards: true, questions: [], round: 0, answers: [],
    };
    data.games[g.code] = g;
    await save();
    return json(res, 200, view(g, me));
  }

  const m = path.match(/^\/api\/games\/([A-Za-z]{4})(\/[a-z]+)?$/);
  if (!m) return json(res, 404, { error: "not found" });
  if (method === "GET" && !m[2]) return json(res, 200, view(getGame(m[1]), me));
  if (method !== "POST") return json(res, 404, { error: "not found" });

  // Read the body before touching the game, so each action below runs in one go.
  const b = await readJson(req);
  const g = getGame(m[1]);
  const needMember = () => { if (!g.members.includes(me)) throw fail(403, "Join the game first"); };
  const needHost = () => { if (g.hostId !== me) throw fail(403, "Only the host can do that"); };
  const needPhase = (...ps) => { if (!ps.includes(g.phase)) throw fail(409, "The game has moved on"); };
  // Host buttons say which round they were pressed in, so a double tap can't skip a question.
  const needRound = () => { if (b.round !== g.round + 1) throw fail(409, "The game has moved on"); };

  switch (m[2]) {
    case "/join":
      if (!g.members.includes(me)) {
        if (g.members.length >= MAX_MEMBERS) throw fail(400, "This game is full");
        g.members.push(me);
      }
      break;

    case "/host": // take over from a host who has gone quiet
      needMember();
      if (g.hostId === me) break;
      if (!hostAway(g)) throw fail(409, `${profiles.name(g.hostId)} is hosting`);
      g.hostId = me;
      break;

    case "/leave":
      needMember();
      removeMember(g, me);
      await save();
      return json(res, 200, { ok: true });

    case "/remove":
      needHost();
      if (b.id === me) throw fail(400, "Use Leave game instead");
      if (!g.members.includes(b.id)) throw fail(404, "They already left");
      removeMember(g, b.id);
      break;

    case "/pair":
      needMember();
      needPhase("lobby");
      if (b.id === me || !g.members.includes(b.id)) throw fail(400, "Pick someone in the game");
      if (coupleOf(g, me)) throw fail(409, "You already have a partner");
      if (coupleOf(g, b.id)) throw fail(409, `${profiles.name(b.id)} already has a partner`);
      g.couples.push({ id: randomUUID(), a: me, b: b.id });
      break;

    case "/unpair":
      needMember();
      needPhase("lobby");
      g.couples = g.couples.filter((c) => c.a !== me && c.b !== me);
      break;

    case "/settings":
      needHost();
      needPhase("lobby");
      applySettings(g, b);
      break;

    case "/start":
      needHost();
      needPhase("lobby");
      if (!g.couples.length) throw fail(400, "You need at least one couple");
      if (!g.packs.length) throw fail(400, "Pick at least one kind of question");
      g.questions = [];
      g.questions = draw(g, g.count);
      g.answers = g.questions.map(() => ({}));
      g.round = 0;
      g.phase = "play";
      markAsked(g);
      break;

    case "/answer": {
      const c = coupleOf(g, me);
      if (!c) throw fail(403, "You're watching this one");
      needPhase("play");
      needRound();
      const ok = (n) => Number.isInteger(n) && n >= 0 && n < optionsFor(g.questions[g.round], c).length;
      if (!ok(b.self) || !ok(b.guess)) throw fail(400, "Pick an answer for each of you");
      g.answers[g.round][me] = { self: b.self, guess: b.guess };
      closeIfAllIn(g);
      break;
    }

    case "/reveal": // host stops waiting; a missing answer scores nothing
      needHost();
      needPhase("play");
      needRound();
      closeRound(g);
      break;

    case "/results": // everyone has held up their guess
      needHost();
      needPhase("show");
      needRound();
      g.phase = "reveal";
      break;

    case "/skip": {
      needHost();
      needPhase("play");
      needRound();
      const [q] = draw(g, 1);
      if (!q) throw fail(400, "No questions left to swap in");
      g.questions[g.round] = q;
      g.answers[g.round] = {};
      markAsked(g);
      break;
    }

    case "/next":
      needHost();
      needPhase("reveal");
      needRound();
      if (g.round + 1 >= g.questions.length) {
        g.phase = "done";
      } else {
        g.round++;
        g.phase = "play";
        markAsked(g);
      }
      break;

    case "/end": { // host stops early; only revealed rounds count
      needHost();
      needPhase("play", "show", "reveal");
      const rounds = finishedRounds(g);
      if (!rounds) {
        backToLobby(g);
        break;
      }
      g.questions.length = g.answers.length = rounds;
      g.round = rounds - 1;
      g.phase = "done";
      break;
    }

    case "/again":
      needHost();
      needPhase("done");
      backToLobby(g);
      break;

    default:
      return json(res, 404, { error: "not found" });
  }
  await save();
  return json(res, 200, view(g, me));
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    const rel = normalize(url.pathname === "/" ? "/index.html" : url.pathname).replace(/^(\.\.[/\\])+/, "");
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
}).listen(PORT, () => console.log(`listening on ${PORT}`));
