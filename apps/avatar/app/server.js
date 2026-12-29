// Almost You: the avatar creator. A static site, plus GET /a/<code>.svg, which draws any avatar from its code.
// Nothing is stored here: the code in the address is the whole avatar.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { decode, render } from "./public/avatar.js";

const PUBLIC = join(import.meta.dirname, "public");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2",
};

createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/api/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }

  // Other sites fetch this to turn a code into their own copy of the picture, so any origin may read it.
  const m = url.pathname.match(/^\/a\/([\w-]{2,61})\.svg$/);
  if (m) {
    const avatar = decode(m[1]);
    if (!avatar) return res.writeHead(404, { "access-control-allow-origin": "*" }).end("Not an avatar code");
    res.writeHead(200, {
      "content-type": "image/svg+xml", "access-control-allow-origin": "*", "cache-control": "public, max-age=3600",
      "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'",
    });
    return res.end(render(avatar, { size: 512 }));
  }

  try {
    const rel = normalize(url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
    const body = await readFile(join(PUBLIC, rel));
    res.writeHead(200, { "content-type": TYPES[extname(rel)] || "application/octet-stream", "x-content-type-options": "nosniff" });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(process.env.PORT || 3000, () => console.log("listening"));
