#!/usr/bin/env bash
# One-time setup inside WSL (Ubuntu) on the Windows server. Run as your normal Ubuntu user:
#   curl -fsSL https://raw.githubusercontent.com/Corndog55/dumb-ideas/main/scripts/setup-wsl.sh | bash
# Safe to run again.
#
# It installs Docker Engine (no Docker Desktop), clones the repo to ~/dumb-ideas, copies the
# secrets files from the old Windows copy of the repo, restores app data saved by
# scripts/backup-docker-desktop.ps1, and installs a systemd timer that runs deploy.sh every minute.
# Windows starts this Ubuntu at boot through scripts/windows-autostart.ps1.
set -euo pipefail

repo="https://github.com/Corndog55/dumb-ideas.git"
dir="$HOME/dumb-ideas"
me="$(id -un)"

say() { printf '\n==> %s\n' "$*"; }

# 1. systemd must run inside WSL so Docker starts with the distro.
if [ "$(ps -p 1 -o comm=)" != "systemd" ]; then
  say "Turning on systemd in WSL"
  printf '\n[boot]\nsystemd=true\n' | sudo tee -a /etc/wsl.conf >/dev/null
  echo "Done. In Windows PowerShell run:  wsl --shutdown"
  echo "Then open Ubuntu again and run this script again."
  exit 0
fi

# 2. Docker Engine from Docker's own apt repository.
if ! dpkg -s docker-ce >/dev/null 2>&1; then
  say "Installing Docker Engine"
  sudo apt-get update
  sudo apt-get install -y ca-certificates curl git
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  sudo chmod a+r /etc/apt/keyrings/docker.asc
  codename="$(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")"
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $codename stable" |
    sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
  sudo apt-get update
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
sudo apt-get install -y git >/dev/null
sudo systemctl enable --now docker
# Lets you run docker without sudo (takes effect in a new Ubuntu window).
sudo usermod -aG docker "$me"

# 3. The repo lives inside Linux, not on C:, so builds are fast and file paths just work.
if [ ! -d "$dir/.git" ]; then
  say "Cloning the repo to $dir"
  git clone "$repo" "$dir"
fi
chmod +x "$dir"/scripts/*.sh

# 4. Secrets: copy from the old Windows copy of the repo if there is one. Never printed.
old=""
for c in /mnt/c/Users/*/dumb-ideas; do [ -f "$c/proxy/.env" ] && old="$c" && break; done
for f in proxy/.env apps/workout/.env; do
  if [ ! -f "$dir/$f" ] && [ -n "$old" ] && [ -f "$old/$f" ]; then
    say "Copying $f from $old"
    cp "$old/$f" "$dir/$f"
    chmod 600 "$dir/$f"
  fi
done
if [ ! -f "$dir/proxy/.env" ]; then
  cp "$dir/proxy/.env.example" "$dir/proxy/.env"
  chmod 600 "$dir/proxy/.env"
  echo "Fill in DOMAIN and TUNNEL_TOKEN:  nano $dir/proxy/.env   Then run this script again."
  exit 1
fi

# 5. systemd units. The timer starts 30 seconds after boot, then every minute.
say "Installing the deploy timer"
sudo tee /etc/systemd/system/dumb-ideas-deploy.service >/dev/null <<EOF
[Unit]
Description=dumb-ideas deploy (pull main, start every app)
After=docker.service network-online.target
Wants=docker.service network-online.target

[Service]
Type=oneshot
User=$me
ExecStart=$dir/scripts/deploy.sh
EOF
sudo tee /etc/systemd/system/dumb-ideas-deploy.timer >/dev/null <<EOF
[Unit]
Description=Run dumb-ideas deploy every minute

[Timer]
OnBootSec=30s
OnUnitActiveSec=1min
AccuracySec=5s

[Install]
WantedBy=timers.target
EOF
sudo systemctl daemon-reload

# 6. First deploy. Builds every app; takes a few minutes the first time.
say "Deploying every app"
sudo -u "$me" "$dir/scripts/deploy.sh" --force || true

# 7. Restore app data saved from Docker Desktop (C:\Users\<you>\dumb-ideas-backup\*.tgz).
for tgz in /mnt/c/Users/*/dumb-ideas-backup/*.tgz; do
  [ -f "$tgz" ] || continue
  vol="$(basename "$tgz" .tgz)"
  mark="$dir/.restored-$vol"
  [ -f "$mark" ] && continue
  project="$(sudo docker volume inspect -f '{{index .Labels "com.docker.compose.project"}}' "$vol" 2>/dev/null || true)"
  if [ -z "$project" ] || [ ! -f "$dir/apps/$project/docker-compose.yml" ]; then
    echo "!! Skipping $vol: no app uses it"
    continue
  fi
  say "Restoring $vol into $project"
  sudo docker compose -p "$project" -f "$dir/apps/$project/docker-compose.yml" stop
  sudo docker run --rm -v "$vol:/data" -v "$(dirname "$tgz"):/backup:ro" alpine \
    sh -c "find /data -mindepth 1 -delete && tar xzf /backup/$vol.tgz -C /data"
  sudo docker compose -p "$project" -f "$dir/apps/$project/docker-compose.yml" start
  touch "$mark"
done

sudo systemctl enable --now dumb-ideas-deploy.timer

say "Done"
sudo docker ps --format 'table {{.Names}}\t{{.Status}}'
echo
echo "Deploy log: $dir/deploy.log"
echo "Last step is in Windows: run scripts/windows-autostart.ps1 as admin (see the README)."
