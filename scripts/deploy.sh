#!/usr/bin/env bash
# Runs inside WSL (Ubuntu) on the Windows server. Pulls main and brings every app up.
# The dumb-ideas-deploy systemd timer runs it every minute (see scripts/setup-wsl.sh).
# - Starts any stopped app or proxy container, even when main has not changed.
# - Deploys when main has a commit that has not deployed cleanly yet.
# - A failed deploy retries every 15 minutes until it works or main changes.
# Run by hand with --force to deploy now, even if nothing changed:
#   ~/dumb-ideas/scripts/deploy.sh --force
#
# Everything is inside main() so bash reads the whole script before running it.
# (git reset below can rewrite this file while it runs.)

main() {
  set -u
  local force=0
  [ "${1:-}" = "--force" ] && force=1
  local root
  root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  cd "$root" || exit 1
  local log="$root/deploy.log"
  local ok_file="$root/.deploy-ok"        # last commit that deployed with no errors
  local fail_file="$root/.deploy-failed"  # last commit that failed, and when (file time)

  # Docker starts with the distro. Try again next minute if it is not up yet.
  docker info >/dev/null 2>&1 || exit 0

  # After a reboot or crash, start any stopped container. Containers restart on their own
  # (restart: unless-stopped); this catches the rest. Only projects that already have
  # containers: a new or never-built app waits for a deploy.
  local known=" proxy $(list_apps | tr '\n' ' ') "
  local heal="" p
  for p in $(docker ps -a --filter status=exited --filter status=created \
      --format '{{.Label "com.docker.compose.project"}}' | sort -u); do
    case "$known" in *" $p "*) heal="$heal $p" ;; esac
  done
  if [ -n "$heal" ]; then
    {
      echo "$(date -Is) Starting stopped containers:$heal"
      ensure_network
      for p in $heal; do
        docker compose -p "$p" -f "$(compose_file "$p")" up -d --no-build || echo "!! $p did not start"
      done
    } >>"$log" 2>&1
  fi

  git fetch --quiet origin main || exit 0
  local target
  target="$(git rev-parse origin/main)" || exit 0
  if [ "$force" = 0 ]; then
    [ "$(cat "$ok_file" 2>/dev/null)" = "$target" ] && exit 0
    if [ "$(cat "$fail_file" 2>/dev/null)" = "$target" ] && [ -n "$(find "$fail_file" -mmin -15)" ]; then
      exit 0
    fi
  fi

  # Keep the log small: start a new one past 1 MB, keeping one old copy.
  if [ -f "$log" ] && [ "$(stat -c %s "$log")" -gt 1048576 ]; then mv -f "$log" "$log.old"; fi
  deploy "$target" "$ok_file" "$fail_file" 2>&1 | tee -a "$log"
  exit "${PIPESTATUS[0]}"
}

deploy() {
  local target="$1" ok_file="$2" fail_file="$3"
  local errors=() app p
  git reset --hard --quiet origin/main
  echo "$(date -Is) Deploying $(git rev-parse --short HEAD)"
  ensure_network

  # Each app builds on its own. A failed build leaves that app's old container running
  # and does not stop the other apps.
  local apps
  apps=" $(list_apps | tr '\n' ' ') "
  for app in $apps; do
    echo "==> $app"
    if ! docker compose -p "$app" -f "apps/$app/docker-compose.yml" up -d --build --remove-orphans; then
      errors+=("$app"); echo "!! $app failed"
    fi
  done

  # Stop apps whose folder was deleted. Only touches containers this repo labeled.
  for p in $(docker ps -a --filter label=dumb-ideas.app \
      --format '{{.Label "com.docker.compose.project"}}' | sort -u); do
    case "$apps" in
      *" $p "*) ;;
      *) echo "==> removing $p (folder deleted)"; docker compose -p "$p" down ;;
    esac
  done

  echo "==> proxy"
  docker compose -p proxy -f proxy/docker-compose.yml up -d || errors+=("proxy")
  # Check the routing config first. If it is bad, Caddy keeps serving the old one.
  if docker exec caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile; then
    docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile || errors+=("caddy reload")
  else
    errors+=("Caddyfile")
    echo "!! Caddyfile is invalid; Caddy is still using the previous config"
  fi

  # Free disk: dangling images, and build cache unused for 30 days.
  docker image prune -f >/dev/null
  docker builder prune -f --filter "until=720h" >/dev/null

  if [ "${#errors[@]}" -eq 0 ]; then
    echo "$target" >"$ok_file"
    rm -f "$fail_file"
    echo "Deploy done."
  else
    echo "$target" >"$fail_file"
    echo "!! Deploy finished with errors: ${errors[*]}. Retrying in 15 minutes."
    return 1
  fi
}

list_apps() {
  local d
  for d in apps/*/; do
    d="$(basename "$d")"
    case "$d" in _*) ;; *) echo "$d" ;; esac
  done
}

compose_file() {
  if [ "$1" = proxy ]; then echo proxy/docker-compose.yml; else echo "apps/$1/docker-compose.yml"; fi
}

ensure_network() {
  docker network inspect web >/dev/null 2>&1 || docker network create web >/dev/null
}

main "$@"; exit
