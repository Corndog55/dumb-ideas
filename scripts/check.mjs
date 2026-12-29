// Checks that every app follows the repo layout and is on the landing page.
// Runs in CI on every push and PR. Run it locally with: node scripts/check.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

// Test sites that stay off the landing page.
const NOT_LISTED = ["hello"];

const root = join(import.meta.dirname, "..");
const errors = [];
const read = (p) => readFileSync(join(root, p), "utf8");

const apps = readdirSync(join(root, "apps"), { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
  .map((d) => d.name);

for (const name of apps) {
  const dir = `apps/${name}`;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) errors.push(`${dir}: folder name must be lowercase letters, digits, dashes (it becomes the subdomain)`);
  if (name === "www") errors.push(`${dir}: "www" is taken by the redirect to the bare domain in proxy/Caddyfile`);
  for (const f of ["docker-compose.yml", "Caddyfile", "app/Dockerfile"]) {
    if (!existsSync(join(root, dir, f))) errors.push(`${dir}: missing ${f}`);
  }
  if (existsSync(join(root, dir, "Caddyfile"))) {
    const caddy = read(`${dir}/Caddyfile`);
    if (!caddy.includes(`http://${name}.{$DOMAIN}`)) errors.push(`${dir}/Caddyfile: site address should be http://${name}.{$DOMAIN}`);
    if (!caddy.includes(`reverse_proxy ${name}-app:3000`)) errors.push(`${dir}/Caddyfile: should proxy to ${name}-app:3000`);
    // Without cache headers Cloudflare keeps .js and .css for hours, so updates look missing.
    if (!caddy.includes('header ?Cache-Control "no-cache"')) errors.push(`${dir}/Caddyfile: add header ?Cache-Control "no-cache" (see apps/_template/Caddyfile.tmpl)`);
  }
  if (existsSync(join(root, dir, "docker-compose.yml"))) {
    const compose = read(`${dir}/docker-compose.yml`);
    if (!compose.includes(`container_name: ${name}-app`)) errors.push(`${dir}/docker-compose.yml: container_name should be ${name}-app`);
    if (!compose.includes("file: ../_common.yml")) errors.push(`${dir}/docker-compose.yml: should extend ../_common.yml (shared restart, logs, healthcheck)`);
  }
}

if (!read("proxy/Caddyfile").includes('header Cache-Control "no-cache"')) errors.push('proxy/Caddyfile: the landing page should send Cache-Control "no-cache"');

// Landing page: every app (except test sites) listed once, and no links to missing apps.
const landing = read("proxy/landing/index.html");
const block = landing.match(/const SITES = \[([\s\S]*?)\];/);
if (!block) {
  errors.push("proxy/landing/index.html: could not find the SITES list");
} else {
  const slugs = [...block[1].matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
  for (const name of apps) {
    if (NOT_LISTED.includes(name)) continue;
    if (!slugs.includes(name)) errors.push(`landing page: add "${name}" to SITES in proxy/landing/index.html`);
  }
  for (const s of slugs) {
    if (!apps.includes(s)) errors.push(`landing page: SITES lists "${s}" but apps/${s} does not exist`);
    if (slugs.indexOf(s) !== slugs.lastIndexOf(s)) errors.push(`landing page: "${s}" is listed twice`);
  }
}

// Shared code (opt-in): an app's copy must be an unchanged copy of one version in shared/<name>/,
// so each app stays pinned to the version it copied.
for (const [name, file, dest] of [["profiles", "profiles.js", "app"], ["avatar-link", "avatar-link.js", "app/public"]]) {
  const versions = readdirSync(join(root, "shared", name), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => read(`shared/${name}/${d.name}/${file}`));
  for (const app of apps) {
    const f = `apps/${app}/${dest}/${file}`;
    if (existsSync(join(root, f)) && !versions.includes(read(f))) {
      errors.push(`${f}: must be an unchanged copy of shared/${name}/<version>/${file} (add a new version instead of editing a copy)`);
    }
  }
}

if (errors.length) {
  console.error([...new Set(errors)].map((e) => `x ${e}`).join("\n"));
  process.exit(1);
}
console.log(`ok: ${apps.length} apps (${apps.join(", ")})`);
