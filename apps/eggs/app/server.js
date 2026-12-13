// Minimal static site plus JSON API. No dependencies.
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, normalize } from "node:path";

const PUBLIC = join(import.meta.dirname, "public");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon",
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".woff2": "font/woff2",
};

// Cache busting: browsers and Cloudflare can keep old game.js/style.css after a deploy.
// Assets are served under /v/<hash of public files>/, which changes whenever any file changes.
// index.html itself is never cached.
const hash = createHash("sha1");
for (const f of (await readdir(PUBLIC)).sort()) hash.update(f).update(await readFile(join(PUBLIC, f)));
const VERSION = hash.digest("hex").slice(0, 10);
const INDEX = (await readFile(join(PUBLIC, "index.html"), "utf8"))
  .replace(/(href|src)="\/?(style\.css|game\.js)"/g, `$1="/v/${VERSION}/$2"`);

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/api/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }
  if (url.pathname === "/" || url.pathname === "/index.html") {
    res.writeHead(200, { "content-type": TYPES[".html"], "cache-control": "no-cache" });
    return res.end(INDEX);
  }
  const versioned = url.pathname.match(/^\/v\/\w+(\/.*)$/);
  const rel = normalize(versioned ? versioned[1] : url.pathname).replace(/^(\.\.[/\\])+/, "");
  try {
    const body = await readFile(join(PUBLIC, rel));
    res.writeHead(200, {
      "content-type": TYPES[extname(rel)] || "application/octet-stream",
      "cache-control": versioned ? "public, max-age=31536000, immutable" : "no-cache",
    });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(3000, () => console.log("listening on 3000"));
