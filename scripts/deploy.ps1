# Runs on the Windows server. Pulls main and brings every app up.
# The "dumb-ideas-deploy" scheduled task calls this every minute; it only acts when main changed.
# Run by hand with -Force to deploy even if nothing changed.
param([switch]$Force)
# Continue, not Stop: git and docker write progress to stderr.
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$log = Join-Path $root "deploy.log"

git fetch --quiet origin main
if (-not $Force -and (git rev-parse HEAD) -eq (git rev-parse origin/main)) { exit 0 }

Start-Transcript -Path $log -Append | Out-Null
try {
  git reset --hard --quiet origin/main
  Write-Output "$(Get-Date -Format s) Deploying $(git rev-parse --short HEAD)"
  if (-not (docker network ls -q --filter "name=^web$")) { docker network create web | Out-Null }
  Get-ChildItem apps -Directory | Where-Object { -not $_.Name.StartsWith("_") } | ForEach-Object {
    Write-Output "==> $($_.Name)"
    docker compose -p $_.Name -f (Join-Path $_.FullName "docker-compose.yml") up -d --build --remove-orphans
    if ($LASTEXITCODE -ne 0) { Write-Output "!! $($_.Name) failed" }
  }
  docker compose -p proxy -f proxy/docker-compose.yml up -d
  docker exec caddy caddy reload --config /etc/caddy/Caddyfile
  docker image prune -f | Out-Null
  Write-Output "Deploy done."
} finally {
  Stop-Transcript | Out-Null
}
