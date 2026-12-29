// profiles v2: lightweight per-app profiles (a display name plus a sign-in code, no password),
// now with avatars: an emoji on a colored circle, or an uploaded photo.
//
// Opt-in. An app that wants profiles copies this file to apps/<name>/app/profiles.js unchanged.
// scripts/check.mjs fails if a copy differs from every version in shared/profiles/, so an app
// stays pinned to the version it copied. To change behavior, add a new version folder and let
// apps move to it one at a time; never edit a version in place.
//
// Each app keeps its own profiles in its own data. The cookie is host-only (no Domain
// attribute), so a profile on one subdomain is never seen by another.
//
// Usage:
//   import { createProfiles } from "./profiles.js";
//   const profiles = createProfiles({ data, save });   // data.profiles is created if missing
//   // in the request handler, before the app's own routes:
//   if (await profiles.handle(req, res, url)) return;
//   const me = profiles.current(req);                  // { id, name, avatar } or null
//   profiles.name(id), profiles.avatar(id)             // for showing other people
//
// A profile as the browser sees it: { id, name, avatar } where avatar is the image URL
// (it changes when the avatar does, so it can be cached).
//
// Routes it serves (JSON unless noted):
//   GET  /api/profile               -> { profile | null, emojis, colors }
//   POST /api/profile               { name } -> creates a profile (random emoji avatar), signs in,
//                                    returns { profile, code }
//   PUT  /api/profile               { name } -> renames the signed-in profile
//   PUT  /api/profile/avatar        { emoji, color } or { photo: "data:image/jpeg;base64,..." }
//                                    (photo: a square JPEG of at most 48 KB; resize it in the browser)
//   GET  /api/profile/avatar/<id>   -> the image (SVG for emoji, JPEG for photos); public
//   GET  /api/profile/code          -> { code } for the signed-in profile (to use on another device)
//   POST /api/profile/login         { code } -> signs in with a sign-in code
//   POST /api/profile/logout        -> signs out on this device
//
// Upgrading from v1 needs nothing: profiles without an avatar get an emoji one on first load.
import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L
const COOKIE = "profile";
const MAX_PROFILES = 50_000;
const MAX_PHOTO = 48 * 1024;

export const EMOJIS = [
  "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🦉", "🦄", "🐙", "🦀",
  "🐢", "🦖", "🐳", "🦩", "🍕", "🌮", "🍔", "🍩", "🧀", "🍓", "🍋", "🥑", "🌶️", "🍄", "🌵", "🌻",
  "⭐", "🔥", "🌈", "⚡", "🎸", "🎲", "🚀", "👽", "🤖", "👻", "😎", "🤠", "🥸", "🤓", "😺", "💀",
];
export const COLORS = ["#e4572e", "#f3a712", "#a8c256", "#29bf12", "#17a398", "#2e86ab", "#4361ee", "#7b2cbf", "#c9184a", "#ff70a6", "#6c757d", "#2b2d42"];

const sha = (s) => createHash("sha256").update(s).digest("hex");
const normCode = (s) => String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const bad = (status, msg) => Object.assign(new Error(msg), { status });

function newCode() {
  // 10 characters, about 49 bits. Shown as XXXXX-XXXXX.
  const bytes = randomBytes(10);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return out;
}

const fmtCode = (c) => `${c.slice(0, 5)}-${c.slice(5)}`;
const randomAvatar = () => ({ emoji: EMOJIS[randomInt(EMOJIS.length)], color: COLORS[randomInt(COLORS.length)], v: 1 });

function cleanName(s) {
  const t = String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
  if (!t) throw bad(400, "Name required");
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

async function readJson(req, limit = 4096) {
  let size = 0;
  const parts = [];
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw bad(413, "too large");
    parts.push(c);
  }
  try {
    return JSON.parse(Buffer.concat(parts).toString("utf8") || "{}");
  } catch {
    throw bad(400, "bad json");
  }
}

function emojiSvg(a) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="${a.color}"/><text x="50" y="54" font-size="58" text-anchor="middle" dominant-baseline="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${a.emoji}</text></svg>`;
}

export function createProfiles({ data, save }) {
  data.profiles ??= {}; // id -> { id, name, codeHash, created, avatar: { emoji, color, v } | { photo, v } }
  const old = Object.values(data.profiles).filter((p) => !p.avatar); // profiles from v1
  for (const p of old) p.avatar = randomAvatar();
  if (old.length) save();
  const byHash = new Map(Object.values(data.profiles).map((p) => [p.codeHash, p]));
  const failures = new Map(); // ip -> { count, since }

  const avatar = (id) => {
    const p = data.profiles[id];
    return p ? `/api/profile/avatar/${p.id}?v=${p.avatar.v}` : null;
  };
  const pub = (p) => ({ id: p.id, name: p.name, avatar: avatar(p.id) });

  function lookup(code) {
    if (code.length !== 10) return null;
    // Only the SHA-256 of each code is stored, so a leaked data file can't be used to sign in.
    return byHash.get(sha(code)) ?? null;
  }

  function current(req) {
    const p = lookup(readCookie(req));
    return p ? pub(p) : null;
  }

  function limit(req) {
    const ip = req.headers["cf-connecting-ip"] || req.socket.remoteAddress;
    const f = failures.get(ip);
    if (f && Date.now() - f.since > 15 * 60_000) failures.delete(ip);
    if ((failures.get(ip)?.count || 0) >= 10) throw bad(429, "Too many wrong codes. Wait 15 minutes.");
    return () => {
      const cur = failures.get(ip) || { count: 0, since: Date.now() };
      cur.count++;
      failures.set(ip, cur);
    };
  }

  function cleanAvatar(b, old) {
    const v = (old?.v || 0) + 1;
    if (typeof b.photo === "string") {
      const m = b.photo.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
      if (!m) throw bad(400, "Photo must be a JPEG");
      const buf = Buffer.from(m[1], "base64");
      if (buf.length > MAX_PHOTO) throw bad(413, "Photo is too large");
      if (buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) throw bad(400, "Photo must be a JPEG");
      return { photo: buf.toString("base64"), v };
    }
    if (!EMOJIS.includes(b.emoji) || !COLORS.includes(b.color)) throw bad(400, "Pick an emoji and a color from the list");
    return { emoji: b.emoji, color: b.color, v };
  }

  async function handle(req, res, url) {
    const path = url.pathname;
    if (path !== "/api/profile" && !path.startsWith("/api/profile/")) return false;

    const am = path.match(/^\/api\/profile\/avatar\/([0-9a-f-]{36})$/);
    if (am && req.method === "GET") {
      const p = data.profiles[am[1]];
      if (!p) throw bad(404, "No such profile");
      const cache = "public, max-age=31536000, immutable"; // the URL carries the version
      if (p.avatar.photo) {
        res.writeHead(200, { "content-type": "image/jpeg", "cache-control": cache });
        res.end(Buffer.from(p.avatar.photo, "base64"));
      } else {
        res.writeHead(200, { "content-type": "image/svg+xml", "cache-control": cache });
        res.end(emojiSvg(p.avatar));
      }
      return true;
    }

    const me = lookup(readCookie(req));

    if (path === "/api/profile" && req.method === "GET") {
      json(res, 200, { profile: me ? pub(me) : null, emojis: EMOJIS, colors: COLORS });
      return true;
    }

    if (path === "/api/profile" && req.method === "POST") {
      const { name } = await readJson(req);
      if (Object.keys(data.profiles).length >= MAX_PROFILES) throw bad(503, "Too many profiles");
      const code = newCode();
      const p = { id: randomUUID(), name: cleanName(name), codeHash: sha(code), created: new Date().toISOString(), avatar: randomAvatar() };
      data.profiles[p.id] = p;
      byHash.set(p.codeHash, p);
      await save();
      setCookie(req, res, code);
      json(res, 200, { profile: pub(p), code: fmtCode(code) });
      return true;
    }

    if (!me && ["/api/profile", "/api/profile/avatar", "/api/profile/code"].includes(path)) throw bad(401, "Not signed in");

    if (path === "/api/profile" && req.method === "PUT") {
      me.name = cleanName((await readJson(req)).name);
      await save();
      json(res, 200, { profile: pub(me) });
      return true;
    }

    if (path === "/api/profile/avatar" && req.method === "PUT") {
      me.avatar = cleanAvatar(await readJson(req, MAX_PHOTO * 1.4 + 1024), me.avatar);
      await save();
      json(res, 200, { profile: pub(me) });
      return true;
    }

    if (path === "/api/profile/code" && req.method === "GET") {
      json(res, 200, { code: fmtCode(readCookie(req)) });
      return true;
    }

    if (path === "/api/profile/login" && req.method === "POST") {
      const fail = limit(req);
      const code = normCode((await readJson(req)).code);
      const p = lookup(code);
      if (!p) {
        fail();
        throw bad(401, "That code didn't match a profile");
      }
      setCookie(req, res, code);
      json(res, 200, { profile: pub(p) });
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

  return { handle, current, name: (id) => data.profiles[id]?.name ?? "Someone", avatar };
}
