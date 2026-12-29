# dumb-ideas

One-off ideas, each served from one Windows computer at `https://<name>.almostcertian.com`.

## How it works

- `apps/<name>/` holds one idea: a `docker-compose.yml`, an `app/` folder, and a `Caddyfile` site block.
- `apps/_common.yml` holds settings every app shares (restart policy, log size cap, healthcheck on `/api/health`). Each app's compose file extends it.
- `shared/profiles/` is an opt-in profile system (name plus sign-in code) that apps can copy in. Each app keeps its own profiles. See its README.
- `shared/avatar-link/` lets an app send people to the avatar maker (`apps/avatar`) and get a picture back. See its README.
- `proxy/landing/index.html` is the landing page at `https://almostcertian.com`. Caddy serves it as a static file.
- Docker Engine runs inside WSL (Ubuntu) on the Windows computer. There is no Docker Desktop. Windows starts Ubuntu at boot, before anyone signs in, so the sites come back on their own after a restart.
- `proxy/` runs Cloudflare Tunnel and Caddy in Docker. The tunnel brings traffic in with no open ports on the home network. Cloudflare handles HTTPS. Caddy routes each subdomain to its app.
- A systemd timer inside Ubuntu checks GitHub every minute. When `main` changes, it pulls and rebuilds (`scripts/deploy.sh`). It also starts any stopped container. Nothing on GitHub can reach into the computer.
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

The repo and Docker live inside Ubuntu (WSL) at `~/dumb-ideas`. Windows only starts Ubuntu at boot.

1. In PowerShell as administrator: `wsl --install -d Ubuntu`. Restart if asked. Ubuntu opens and asks for a new Linux username and password (used for `sudo` inside Ubuntu only).
2. In the Ubuntu window:
   `curl -fsSL https://raw.githubusercontent.com/Corndog55/dumb-ideas/main/scripts/setup-wsl.sh | bash`
   If it says it turned on systemd, run `wsl --shutdown` in PowerShell, open Ubuntu again, and run it again. It installs Docker Engine, clones the repo, copies `proxy/.env` from an old `C:\Users\<you>\dumb-ideas` copy if there is one (or asks you to fill it in), deploys every app, and turns on the every-minute timer.
3. Get `scripts/windows-autostart.ps1` (any copy of the repo on C: works) and run it in PowerShell as administrator, signed in as the same Windows user:
   `powershell -ExecutionPolicy Bypass -File C:\Users\<you>\dumb-ideas\scripts\windows-autostart.ps1`
   It adds the `dumb-ideas-wsl` task: at startup, with nobody signed in, it starts Ubuntu and keeps it running. No password is stored (logon type S4U, "Do not store password").
4. In Windows power settings, set sleep to Never.

Moving from Docker Desktop: before step 1, run `scripts/backup-docker-desktop.ps1` while Docker Desktop still runs. It removes the old deploy task and saves app data (tasting, workout) to `C:\Users\<you>\dumb-ideas-backup`. Then uninstall Docker Desktop. Step 2 restores the data.

### After a restart

Windows starts Ubuntu about a minute after boot. systemd starts Docker, every container comes back (`restart: unless-stopped`), and the deploy timer starts any that did not. The sites are back within about 2 minutes, with nobody signed in.

Useful commands, in Ubuntu:

- `docker ps` shows what is running.
- `~/dumb-ideas/scripts/deploy.sh --force` deploys now.
- `tail -n 50 ~/dumb-ideas/deploy.log` shows the last deploys.
- `systemctl status dumb-ideas-deploy.timer` shows the timer.

To take an app offline for good, delete its folder. A container stopped by hand starts again within a minute. Don't run `wsl --shutdown` on the server: it stops every site until the `dumb-ideas-wsl` task starts Ubuntu again (within 5 minutes).

Secrets live only in `~/dumb-ideas/proxy/.env` inside Ubuntu. It is git-ignored. Deploy output goes to `deploy.log` (rolls over to `deploy.log.old` at 1 MB).
