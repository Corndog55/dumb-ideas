# Runs on the Windows server. Pulls main and brings every app up.
# The "dumb-ideas-deploy" scheduled task calls this every minute and at sign-in.
# It starts Docker Desktop if needed and restarts stopped containers after a reboot.
# It deploys when main has a commit that has not deployed cleanly yet.
# A failed deploy retries every 15 minutes until it works or main changes.
# Run by hand with -Force to deploy now, even if nothing changed.
param([switch]$Force)
# Continue, not Stop: git and docker write progress to stderr.
$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
$log = Join-Path $root "deploy.log"
$okFile = Join-Path $root ".deploy-ok"         # last commit that deployed with no errors
$failFile = Join-Path $root ".deploy-failed"   # last commit that failed, and when (file time)

# Docker Desktop can take a few minutes to start after sign-in. Start it if it is not
# running (after a reboot), then try again next minute.
docker info *> $null
if ($LASTEXITCODE -ne 0) {
  $dockerExe = Join-Path $env:ProgramFiles "Docker\Docker\Docker Desktop.exe"
  if ((Test-Path $dockerExe) -and -not (Get-Process "Docker Desktop" -ErrorAction SilentlyContinue)) {
    Start-Process $dockerExe
  }
  exit 0
}

# After a reboot or crash, start any stopped app or proxy container, even if main has not
# changed. Containers restart on their own (restart: unless-stopped); this catches the rest.
# Only projects that already have containers: a new or never-built app waits for a deploy.
$known = @("proxy") + (Get-ChildItem apps -Directory | Where-Object { -not $_.Name.StartsWith("_") }).Name
function Get-Projects($psArgs) {
  docker ps @psArgs --format "{{.Labels}}" |
    ForEach-Object { if ($_ -match 'com\.docker\.compose\.project=([^,]+)') { $Matches[1] } } | Sort-Object -Unique
}
$stopped = @(Get-Projects @("-a", "--filter", "status=exited", "--filter", "status=created") |
  Where-Object { $known -contains $_ })
if ($stopped.Count -gt 0) {
  Start-Transcript -Path $log -Append | Out-Null
  try {
    Write-Output "$(Get-Date -Format s) Starting stopped containers: $($stopped -join ', ')"
    if (-not (docker network ls -q --filter "name=^web$")) { docker network create web | Out-Null }
    foreach ($name in $stopped) {
      $file = if ($name -eq "proxy") { "proxy/docker-compose.yml" } else { "apps/$name/docker-compose.yml" }
      docker compose -p $name -f $file up -d --no-build
      if ($LASTEXITCODE -ne 0) { Write-Output "!! $name did not start" }
    }
  } finally {
    Stop-Transcript | Out-Null
  }
}

git fetch --quiet origin main
$target = git rev-parse origin/main
if (-not $target) { exit 0 }
if (-not $Force) {
  if ((Get-Content $okFile -ErrorAction SilentlyContinue) -eq $target) { exit 0 }
  $failed = Get-Item $failFile -ErrorAction SilentlyContinue
  if ($failed -and (Get-Content $failFile) -eq $target -and $failed.LastWriteTime -gt (Get-Date).AddMinutes(-15)) { exit 0 }
}

# Keep the log small: start a new one past 1 MB, keeping one old copy.
if ((Test-Path $log) -and (Get-Item $log).Length -gt 1MB) { Move-Item $log "$log.old" -Force }

Start-Transcript -Path $log -Append | Out-Null
$errors = @()
try {
  git reset --hard --quiet origin/main
  Write-Output "$(Get-Date -Format s) Deploying $(git rev-parse --short HEAD)"
  if (-not (docker network ls -q --filter "name=^web$")) { docker network create web | Out-Null }

  # Each app builds on its own. A failed build leaves that app's old container running
  # and does not stop the other apps.
  $apps = Get-ChildItem apps -Directory | Where-Object { -not $_.Name.StartsWith("_") }
  foreach ($app in $apps) {
    Write-Output "==> $($app.Name)"
    docker compose -p $app.Name -f (Join-Path $app.FullName "docker-compose.yml") up -d --build --remove-orphans
    if ($LASTEXITCODE -ne 0) { $errors += $app.Name; Write-Output "!! $($app.Name) failed" }
  }

  # Stop apps whose folder was deleted. Only touches containers this repo labeled.
  # (No quotes inside --format: Windows PowerShell 5.1 strips them from native arguments.)
  $running = docker ps -a --filter "label=dumb-ideas.app" --format "{{.Labels}}" |
    ForEach-Object { if ($_ -match 'com\.docker\.compose\.project=([^,]+)') { $Matches[1] } } | Sort-Object -Unique
  foreach ($name in $running) {
    if ($name -and -not ($apps.Name -contains $name)) {
      Write-Output "==> removing $name (folder deleted)"
      docker compose -p $name down
    }
  }

  Write-Output "==> proxy"
  docker compose -p proxy -f proxy/docker-compose.yml up -d
  if ($LASTEXITCODE -ne 0) { $errors += "proxy" }
  # Check the routing config first. If it is bad, Caddy keeps serving the old one.
  docker exec caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
  if ($LASTEXITCODE -eq 0) {
    docker exec caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
    if ($LASTEXITCODE -ne 0) { $errors += "caddy reload" }
  } else {
    $errors += "Caddyfile"
    Write-Output "!! Caddyfile is invalid; Caddy is still using the previous config"
  }

  # Free disk: dangling images, and build cache unused for 30 days.
  docker image prune -f | Out-Null
  docker builder prune -f --filter "until=720h" | Out-Null

  if ($errors.Count -eq 0) {
    Set-Content $okFile $target
    Remove-Item $failFile -ErrorAction SilentlyContinue
    Write-Output "Deploy done."
  } else {
    Set-Content $failFile $target
    Write-Output "!! Deploy finished with errors: $($errors -join ', '). Retrying in 15 minutes."
  }
} finally {
  Stop-Transcript | Out-Null
}
