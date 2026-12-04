# dumb-ideas

One-off ideas, each served from one Windows computer at `https://<name>.almostcertian.com`.

## How it works

- `apps/<name>/` holds one idea: a `docker-compose.yml`, an `app/` folder, and a `Caddyfile` site block.
- `apps/_common.yml` holds settings every app shares (restart policy, log size cap, healthcheck on `/api/health`). Each app's compose file extends it.
- `shared/profiles/` is an opt-in profile system (name plus sign-in code) that apps can copy in. Each app keeps its own profiles. See its README.
- `proxy/landing/index.html` is the landing page at `https://almostcertian.com`. Caddy serves it as a static file.
- `proxy/` runs Cloudflare Tunnel and Caddy in Docker. The tunnel brings traffic in with no open ports on the home network. Cloudflare handles HTTPS. Caddy routes each subdomain to its app.
- A scheduled task checks GitHub every minute. When `main` changes, it pulls and rebuilds (`scripts/deploy.ps1`). Nothing on GitHub can reach into the computer.
- One app failing to build doesn't stop the others; it keeps its old container. A deploy with any error retries every 15 minutes until it works. A bad Caddyfile is caught before reload, so Caddy keeps the last good routes. Deleting an app's folder stops its container.

## New idea

```
scripts/new-idea.sh my-idea
```

Edit `apps/my-idea/app/`, commit, and push to `main`. It is live within about two minutes.

**Every new site must add itself to the landing page in the same PR.** Add one entry to the `SITES` list at the top of the script in `proxy/landing/index.html` (newest first):

```js
{ slug: "my-idea", emoji: "🎉", name: "My Idea", blurb: "One short, fun sentence about it." },
```

`slug` is the subdomain. Test sites like `hello` stay off the list.

## Checks

Every push and PR runs `.github/workflows/check.yml`. It checks the app layout, confirms every app is on the landing page, validates the Caddy and compose config, and builds every app. Run the layout part locally with `node scripts/check.mjs`. Don't merge a red check: the server deploys `main` on its own.

## One-time setup

### Cloudflare

1. Buy the domain at Cloudflare (Domain Registration > Register Domains), or add an existing domain and switch its nameservers to Cloudflare.
2. Open Networking > Tunnels > Create a tunnel. Pick Cloudflared and name it `dumb-ideas`.
3. On the install screen, choose Docker. Copy only the long token after `--token`. Skip running the command.
4. In the tunnel, open Routes > Add route > Published application. Leave the subdomain blank, pick the domain, and set the service URL to `http://caddy:80` (the `http://` is required).
5. Add a second published application route the same way with subdomain `*`.
6. In DNS > Records, confirm a proxied CNAME `*` points to `<tunnel id>.cfargotunnel.com`. Add it if missing.

### Windows computer

1. Open PowerShell (not as admin) and run:
   `irm https://raw.githubusercontent.com/Corndog55/dumb-ideas/main/scripts/setup.ps1 | iex`
2. If it installs Docker Desktop, restart, open Docker Desktop once, and run the command again.
3. In Docker Desktop > Settings > General, turn on "Start Docker Desktop when you sign in".
4. Run `notepad $HOME\dumb-ideas\proxy\.env` and fill in `DOMAIN` and `TUNNEL_TOKEN`.
5. Run `powershell -ExecutionPolicy Bypass -File $HOME\dumb-ideas\scripts\deploy.ps1 -Force`.
6. In Windows power settings, set sleep to Never. The computer must stay signed in for Docker Desktop to run.
7. Turn on automatic sign-in so a restart (including a Windows Update restart) brings the sites back with nobody at the keyboard. See "After a restart" below.

### After a restart

Docker Desktop only runs while someone is signed in to Windows. Once the server account signs in:

- The `dumb-ideas-deploy` task runs at sign-in and every minute after.
- If Docker Desktop is not running, the task starts it.
- Every container has `restart: unless-stopped`, so Docker brings them back once it is up.
- The task also starts any app or proxy container that is still stopped, even if `main` has not changed. To take an app offline for good, delete its folder; stopping its container in Docker Desktop only lasts until the next minute.

The sites are back within about 3 minutes of sign-in. To get there with nobody at the keyboard, set up automatic sign-in once, from PowerShell:

```
winget install --id Microsoft.Sysinternals.Autologon -e
# open a new PowerShell window, then:
autologon
```

Enter the server account's password and click Enable. Autologon stores it encrypted, not in plain text. If the computer still stops at the sign-in screen, turn off "For improved security, only allow Windows Hello sign-in" in Settings > Accounts > Sign-in options. Anyone with physical access to the computer gets a signed-in desktop. Locking the screen (Win + L) is fine; the sites keep running.

To bring everything back by hand: `powershell -ExecutionPolicy Bypass -File $HOME\dumb-ideas\scripts\deploy.ps1 -Force`

Secrets live only in `proxy/.env` on the computer. It is git-ignored. Deploy output goes to `deploy.log` (rolls over to `deploy.log.old` at 1 MB).
