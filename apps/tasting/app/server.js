// Blind tasting parties: static site plus a small JSON API. Data is one JSON file in DATA_DIR.
// Profiles come from profiles.js (a pinned copy of shared/profiles/v2; don't edit it here).
import { createServer } from "node:http";
import { readFile, readdir, writeFile, rename, mkdir } from "node:fs/promises";
import { createHash, randomInt, randomUUID } from "node:crypto";
import { extname, join, normalize } from "node:path";
import QRCode from "qrcode";
import { createProfiles } from "./profiles.js";

const PUBLIC = join(import.meta.dirname, "public");
const DATA_DIR = process.env.DATA_DIR || join(import.meta.dirname, "data");
const DATA_FILE = join(DATA_DIR, "tasting.json");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json" };

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ"; // party codes: 4 letters, no I/L/O
const MAX_PARTIES = 5000;
const MAX_ITEMS = 60;
const MAX_MEMBERS = 60;
const KEEP_DAYS = 90;
const MAX_PER_PERSON = 10; // the highest limit a host can pick; null means no limit

// A fingerprint of the page's files and this one. It goes into every script and style address, so a
// deploy always loads as a matching set.
const buildHash = createHash("sha256").update(await readFile(import.meta.filename));
for (const f of (await readdir(PUBLIC)).sort()) buildHash.update(await readFile(join(PUBLIC, f)));
const BUILD = buildHash.digest("hex").slice(0, 12);

// ---------- storage ----------

let data;
try {
  data = JSON.parse(await readFile(DATA_FILE, "utf8"));
} catch (e) {
  if (e.code !== "ENOENT") throw e; // a corrupt file should stop the app, not be overwritten
  data = { version: 1, profiles: {}, parties: {} };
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

// Old parties are dropped at startup so the file doesn't grow forever.
const cutoff = Date.now() - KEEP_DAYS * 86400_000;
for (const [code, p] of Object.entries(data.parties)) {
  if (Date.parse(p.created) < cutoff) delete data.parties[code];
}

const profiles = createProfiles({ data, save });

// ---------- helpers ----------

const fail = (status, msg) => Object.assign(new Error(msg), { status });
const perPerson = (v) => {
  if (v == null || v === "" || v === 0) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > MAX_PER_PERSON) throw fail(400, `Limit must be 1 to ${MAX_PER_PERSON}, or none`);
  return n;
};
const text = (s, max, required) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  if (required && !t) throw fail(400, `${required} is required`);
  return t;
};

function newPartyCode() {
  for (let i = 0; i < 100; i++) {
    let c = "";
    for (let j = 0; j < 4; j++) c += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
    if (!data.parties[c]) return c;
  }
  throw fail(503, "Couldn't make a party code. Try again.");
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getParty(code) {
  const p = data.parties[String(code).toUpperCase()];
  if (!p) throw fail(404, "No party with that code");
  return p;
}

// What each member still has to rate: every item except their own.
function progress(p) {
  return p.members.map((id) => {
    const toRate = p.items.filter((it) => it.ownerId !== id);
    const rated = toRate.filter((it) => p.ratings[it.id]?.[id]).length;
    return { id, name: profiles.name(id), avatar: profiles.avatar(id), host: id === p.hostId, brought: p.items.filter((it) => it.ownerId === id).length, rated, toRate: toRate.length, done: rated === toRate.length };
  });
}

// Final results, best average first. me marks your own entry and scores (null for the TV).
function results(p, me) {
  return p.items
      .map((it) => {
        const rs = Object.entries(p.ratings[it.id] || {}).map(([pid, r]) => ({ name: profiles.name(pid), avatar: profiles.avatar(pid), score: r.score, note: r.note, me: pid === me }));
        const avg = rs.length ? rs.reduce((s, r) => s + r.score, 0) / rs.length : null;
        return { id: it.id, number: it.number, label: it.label, notes: it.notes, owner: profiles.name(it.ownerId), ownerAvatar: profiles.avatar(it.ownerId), mine: it.ownerId === me, avg, count: rs.length, ratings: rs.sort((a, b) => b.score - a.score) };
      })
      .sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1) || b.count - a.count || a.number - b.number);
}

// The party as one member sees it. Nothing about who brought what (or anyone else's scores)
// leaves the server before the reveal, except your own entries.
function view(p, me) {
  const members = progress(p);
  const out = {
    code: p.code, name: p.name, theme: p.theme, phase: p.phase, created: p.created, maxPerPerson: p.maxPerPerson ?? null,
    isHost: p.hostId === me, hostName: profiles.name(p.hostId), joined: p.members.includes(me),
    itemCount: p.items.length, members, allDone: members.every((m) => m.done),
  };
  if (!out.joined) return { code: p.code, name: p.name, theme: p.theme, phase: p.phase, hostName: out.hostName, joined: false };

  if (p.phase === "bring") {
    out.items = p.items.filter((it) => it.ownerId === me).map(({ id, label, notes, number }) => ({ id, label, notes, number, mine: true }));
  } else if (p.phase === "taste") {
    out.items = p.items
      .map((it) => {
        const mine = it.ownerId === me;
        const r = p.ratings[it.id]?.[me];
        return { id: it.id, number: it.number, mine, ...(mine ? { label: it.label, notes: it.notes } : {}), ...(r ? { myScore: r.score, myNote: r.note } : {}) };
      })
      .sort((a, b) => a.number - b.number);
  } else {
    out.items = results(p, me);
  }
  return out;
}

function screen(p) {
  const members = progress(p);
  const out = {
    code: p.code, name: p.name, theme: p.theme, phase: p.phase, hostName: profiles.name(p.hostId),
    maxPerPerson: p.maxPerPerson ?? null, people: members.length, itemCount: p.items.length, doneCount: members.filter((m) => m.done).length,
    allDone: members.every((m) => m.done),
  };
  if (p.phase === "bring") {
    out.guests = members.map((m) => ({ name: m.name, avatar: m.avatar, brought: m.brought }));
  } else if (p.phase === "taste") {
    // Everyone but the person who brought it rates each entry.
    out.items = p.items
      .map((it) => {
        const raters = p.members.filter((id) => id !== it.ownerId);
        const rated = raters.filter((id) => p.ratings[it.id]?.[id]).length;
        return { number: it.number, rated, left: raters.length - rated };
      })
      .sort((a, b) => a.number - b.number);
  } else {
    out.items = results(p, null).map(({ id, mine, ratings, ...rest }) => ({ ...rest, ratings: ratings.map(({ me, ...r }) => r) }));
  }
  return out;
}

// ---------- HTTP ----------

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

async function readJson(req, limit = 16_000) {
  let size = 0;
  const parts = [];
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw fail(413, "too large");
    parts.push(c);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString("utf8") || "{}");
  } catch {
    throw fail(400, "bad json");
  }
}

async function handleApi(req, res, url) {
  const path = url.pathname;
  const method = req.method;
  if (path === "/api/health") return json(res, 200, { ok: true });
  if (await profiles.handle(req, res, url)) return;

  // Join link as a QR code. Built from the code only, so it can't be pointed elsewhere.
  if (path === "/api/qr" && method === "GET") {
    const code = String(url.searchParams.get("code") || "").toUpperCase();
    if (!/^[A-Z]{4}$/.test(code)) throw fail(400, "bad code");
    const host = String(req.headers.host || "").replace(/[^a-z0-9.:-]/gi, "");
    const proto = /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https";
    const svg = await QRCode.toString(`${proto}://${host}/#/p/${code}`, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
    res.writeHead(200, { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" });
    return res.end(svg);
  }

  // Public party screen (for a TV). No sign-in, so before the reveal it shows only numbers and
  // how many people still have to rate each one: never what an entry is or who brought it.
  const sm = path.match(/^\/api\/screen\/([A-Za-z]{4})$/);
  if (sm && method === "GET") return json(res, 200, screen(getParty(sm[1])));

  const me = profiles.current(req)?.id;
  if (!me) throw fail(401, "Pick a name first");

  if (path === "/api/parties" && method === "GET") {
    const mine = Object.values(data.parties)
      .filter((p) => p.members.includes(me))
      .sort((a, b) => b.created.localeCompare(a.created))
      .map((p) => ({ code: p.code, name: p.name, theme: p.theme, phase: p.phase, isHost: p.hostId === me, created: p.created }));
    return json(res, 200, { parties: mine });
  }

  if (path === "/api/parties" && method === "POST") {
    const b = await readJson(req);
    if (Object.keys(data.parties).length >= MAX_PARTIES) throw fail(503, "Too many parties right now");
    const p = {
      code: newPartyCode(), name: text(b.name, 50, "Party name"), theme: text(b.theme, 40), maxPerPerson: perPerson(b.maxPerPerson),
      hostId: me, created: new Date().toISOString(), phase: "bring", members: [me], items: [], ratings: {},
    };
    data.parties[p.code] = p;
    await save();
    return json(res, 200, view(p, me));
  }

  const m = path.match(/^\/api\/parties\/([A-Za-z]{4})(\/.*)?$/);
  if (!m) return json(res, 404, { error: "not found" });
  const p = getParty(m[1]);
  const sub = m[2] || "";
  const host = p.hostId === me;
  const member = p.members.includes(me);
  const needMember = () => { if (!member) throw fail(403, "Join the party first"); };
  const needHost = () => { if (!host) throw fail(403, "Only the host can do that"); };
  const done = async () => { await save(); json(res, 200, view(p, me)); };

  if (sub === "" && method === "GET") return json(res, 200, view(p, me));

  if (sub === "" && method === "DELETE") {
    needHost();
    delete data.parties[p.code];
    await save();
    return json(res, 200, { ok: true });
  }

  if (sub === "" && method === "PUT") {
    needHost();
    const b = await readJson(req);
    if ("name" in b) p.name = text(b.name, 50, "Party name");
    if ("theme" in b) p.theme = text(b.theme, 40);
    // Lowering the limit keeps entries already made; it only stops new ones.
    if ("maxPerPerson" in b) p.maxPerPerson = perPerson(b.maxPerPerson);
    return done();
  }

  if (sub === "/join" && method === "POST") {
    if (!member) {
      if (p.phase === "reveal") throw fail(400, "This party has already been revealed");
      if (p.members.length >= MAX_MEMBERS) throw fail(400, "This party is full");
      p.members.push(me);
    }
    return done();
  }

  if (sub === "/leave" && method === "POST") {
    needMember();
    if (host) throw fail(400, "The host can't leave. Delete the party instead.");
    if (p.phase !== "bring" && p.items.some((it) => it.ownerId === me)) throw fail(400, "Your entry is already in the tasting, so you can't leave now");
    p.members = p.members.filter((id) => id !== me);
    p.items = p.items.filter((it) => it.ownerId !== me);
    for (const r of Object.values(p.ratings)) delete r[me];
    return done();
  }

  if (sub === "/items" && method === "POST") {
    needMember();
    if (p.phase !== "bring") throw fail(400, "Entries are closed. Ask the host to reopen them.");
    if (p.items.length >= MAX_ITEMS) throw fail(400, "This party has enough entries");
    const limit = p.maxPerPerson;
    if (limit && p.items.filter((it) => it.ownerId === me).length >= limit) {
      throw fail(400, `The host set a limit of ${limit} ${limit === 1 ? "entry" : "entries"} per person`);
    }
    const b = await readJson(req);
    p.items.push({ id: randomUUID(), ownerId: me, label: text(b.label, 60, "What it is"), notes: text(b.notes, 200), number: null });
    return done();
  }

  const im = sub.match(/^\/items\/([0-9a-f-]{36})$/);
  if (im) {
    needMember();
    const it = p.items.find((x) => x.id === im[1]);
    if (!it || it.ownerId !== me) throw fail(404, "Not your entry");
    if (p.phase !== "bring") throw fail(400, "Entries are closed. Ask the host to reopen them.");
    if (method === "PUT") {
      const b = await readJson(req);
      it.label = text(b.label, 60, "What it is");
      it.notes = text(b.notes, 200);
      return done();
    }
    if (method === "DELETE") {
      p.items = p.items.filter((x) => x !== it);
      delete p.ratings[it.id];
      return done();
    }
  }

  // Close entries and hand out numbers. Entries that already have a number keep it
  // (the cup may be labeled), so reopening and starting again only numbers the new ones.
  if (sub === "/start" && method === "POST") {
    needHost();
    if (p.phase !== "bring") throw fail(400, "Tasting has already started");
    if (p.items.length < 2) throw fail(400, "Add at least 2 entries first");
    let next = Math.max(0, ...p.items.map((it) => it.number || 0)) + 1;
    for (const it of shuffle(p.items.filter((x) => !x.number))) it.number = next++;
    p.phase = "taste";
    return done();
  }

  if (sub === "/reopen" && method === "POST") {
    needHost();
    if (p.phase !== "taste") throw fail(400, "Entries can only reopen during the tasting");
    p.phase = "bring";
    return done();
  }

  const rm = sub.match(/^\/ratings\/([0-9a-f-]{36})$/);
  if (rm && method === "PUT") {
    needMember();
    if (p.phase !== "taste") throw fail(400, "Rating is closed");
    const it = p.items.find((x) => x.id === rm[1]);
    if (!it) throw fail(404, "No such entry");
    if (it.ownerId === me) throw fail(400, "You can't rate your own entry");
    const b = await readJson(req);
    const score = Number(b.score);
    if (!Number.isInteger(score) || score < 1 || score > 10) throw fail(400, "Score must be 1 to 10");
    (p.ratings[it.id] ??= {})[me] = { score, note: text(b.note, 200), at: new Date().toISOString() };
    return done();
  }

  if (sub === "/reveal" && method === "POST") {
    needHost();
    if (p.phase !== "taste") throw fail(400, "Start the tasting first");
    const b = await readJson(req);
    if (!b.force && !progress(p).every((x) => x.done)) throw fail(400, "Not everyone has finished");
    p.phase = "reveal";
    return done();
  }

  if (sub === "/unreveal" && method === "POST") {
    needHost();
    if (p.phase !== "reveal") throw fail(400, "Not revealed yet");
    p.phase = "taste";
    return done();
  }

  return json(res, 404, { error: "not found" });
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
}).listen(3000, () => console.log("listening on 3000"));
