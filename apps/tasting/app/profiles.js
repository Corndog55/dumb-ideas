// profiles v1: lightweight per-app profiles (a display name plus a recovery code, no password).
//
// Opt-in. An app that wants profiles copies this file to apps/<name>/app/profiles.js unchanged.
// scripts/check.mjs fails if a copy differs from every version in shared/profiles/, so an app
// stays pinned to the version it copied. To change behavior, add shared/profiles/v2/ and let
// apps move to it one at a time; never edit v1 in place.
//
// Each app keeps its own profiles in its own data. The cookie is host-only (no Domain
// attribute), so a profile on one subdomain is never seen by another.
//
// Usage:
//   import { createProfiles } from "./profiles.js";
//   const profiles = createProfiles({ data, save });   // data.profiles is created if missing
//   // in the request handler, before the app's own routes:
//   if (await profiles.handle(req, res, url)) return;
//   const me = profiles.current(req);                  // { id, name } or null
//
// Routes it serves (JSON):
//   GET  /api/profile          -> { profile: { id, name } | null }
//   POST /api/profile          { name } -> creates a profile, signs in, returns { profile, code }
//   PUT  /api/profile          { name } -> renames the signed-in profile
//   GET  /api/profile/code     -> { code } for the signed-in profile (to use on another device)
//   POST /api/profile/login    { code } -> signs in with a recovery code
//   POST /api/profile/logout   -> signs out on this device
import { createHash, randomBytes, randomUUID } from "node:crypto";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L
const COOKIE = "profile";
const MAX_PROFILES = 50_000;

const sha = (s) => createHash("sha256").update(s).digest("hex");
const normCode = (s) => String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");

function newCode() {
  // 10 characters, about 49 bits. Shown as XXXXX-XXXXX.
  const bytes = randomBytes(10);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return out;
}

const fmtCode = (c) => `${c.slice(0, 5)}-${c.slice(5)}`;

function cleanName(s) {
  const t = String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
  if (!t) throw Object.assign(new Error("Name required"), { status: 400 });
  return t;
}

function readCookie(req) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === COOKIE) return normCode(decodeURIComponent(v.join("=")));
  }
  return "";
}

function setCookie(req, res, code) {
  const host = String(req.headers.host || "");
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(host);
  const attrs = ["Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${code ? 400 * 86400 : 0}`];
  if (!local) attrs.push("Secure");
  res.setHeader("set-cookie", `${COOKIE}=${code}; ${attrs.join("; ")}`);
}

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let size = 0;
  const parts = [];
  for await (const c of req) {
    size += c.length;
    if (size > 4096) throw Object.assign(new Error("too large"), { status: 413 });
    parts.push(c);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString("utf8") || "{}");
  } catch {
    throw Object.assign(new Error("bad json"), { status: 400 });
  }
}

export function createProfiles({ data, save }) {
  data.profiles ??= {}; // id -> { id, name, codeHash, created }
  const byHash = new Map(Object.values(data.profiles).map((p) => [p.codeHash, p]));
  const failures = new Map(); // ip -> { count, since }

  function lookup(code) {
    if (code.length !== 10) return null;
    // Only the SHA-256 of each code is stored, so a leaked data file can't be used to sign in.
    return byHash.get(sha(code)) ?? null;
  }

  function current(req) {
    const p = lookup(readCookie(req));
    return p ? { id: p.id, name: p.name } : null;
  }

  function limit(req) {
    const ip = req.headers["cf-connecting-ip"] || req.socket.remoteAddress;
    const f = failures.get(ip);
    if (f && Date.now() - f.since > 15 * 60_000) failures.delete(ip);
    if ((failures.get(ip)?.count || 0) >= 10) throw Object.assign(new Error("Too many wrong codes. Wait 15 minutes."), { status: 429 });
    return () => {
      const cur = failures.get(ip) || { count: 0, since: Date.now() };
      cur.count++;
      failures.set(ip, cur);
    };
  }

  async function handle(req, res, url) {
    const path = url.pathname;
    if (path !== "/api/profile" && !path.startsWith("/api/profile/")) return false;
    const me = current(req);

    if (path === "/api/profile" && req.method === "GET") {
      json(res, 200, { profile: me });
      return true;
    }

    if (path === "/api/profile" && req.method === "POST") {
      const { name } = await readJson(req);
      if (Object.keys(data.profiles).length >= MAX_PROFILES) throw Object.assign(new Error("Too many profiles"), { status: 503 });
      const code = newCode();
      const p = { id: randomUUID(), name: cleanName(name), codeHash: sha(code), created: new Date().toISOString() };
      data.profiles[p.id] = p;
      byHash.set(p.codeHash, p);
      await save();
      setCookie(req, res, code);
      json(res, 200, { profile: { id: p.id, name: p.name }, code: fmtCode(code) });
      return true;
    }

    if (path === "/api/profile" && req.method === "PUT") {
      if (!me) throw Object.assign(new Error("Not signed in"), { status: 401 });
      const { name } = await readJson(req);
      data.profiles[me.id].name = cleanName(name);
      await save();
      json(res, 200, { profile: { id: me.id, name: data.profiles[me.id].name } });
      return true;
    }

    if (path === "/api/profile/code" && req.method === "GET") {
      if (!me) throw Object.assign(new Error("Not signed in"), { status: 401 });
      json(res, 200, { code: fmtCode(readCookie(req)) });
      return true;
    }

    if (path === "/api/profile/login" && req.method === "POST") {
      const fail = limit(req);
      const code = normCode((await readJson(req)).code);
      const p = lookup(code);
      if (!p) {
        fail();
        throw Object.assign(new Error("That code didn't match a profile"), { status: 401 });
      }
      setCookie(req, res, code);
      json(res, 200, { profile: { id: p.id, name: p.name } });
      return true;
    }

    if (path === "/api/profile/logout" && req.method === "POST") {
      setCookie(req, res, "");
      json(res, 200, { profile: null });
      return true;
    }

    json(res, 404, { error: "not found" });
    return true;
  }

  return { handle, current, name: (id) => data.profiles[id]?.name ?? "Someone" };
}
