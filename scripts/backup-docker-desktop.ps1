# One-time step when moving from Docker Desktop to Docker in WSL. Run in PowerShell (not as
# admin) while Docker Desktop is still installed and running:
#   powershell -ExecutionPolicy Bypass -File $HOME\dumb-ideas\scripts\backup-docker-desktop.ps1
# It stops the old every-minute deploy task, stops the app containers so their files are not
# mid-write, and saves each app's data volume to $HOME\dumb-ideas-backup\<volume>.tgz.
# scripts/setup-wsl.sh restores those files inside WSL.
$ErrorActionPreference = "Stop"
$backup = Join-Path $HOME "dumb-ideas-backup"
New-Item -ItemType Directory -Force $backup | Out-Null

# The old task would restart containers within a minute.
if (Get-ScheduledTask -TaskName "dumb-ideas-deploy" -ErrorAction SilentlyContinue) {
  Unregister-ScheduledTask -TaskName "dumb-ideas-deploy" -Confirm:$false
  Write-Host "Removed the old dumb-ideas-deploy task."
}

$ErrorActionPreference = "Continue"
docker info *> $null
if ($LASTEXITCODE -ne 0) { Write-Host "Docker Desktop is not running. Open it, wait for Engine running, and run this again."; exit 1 }

foreach ($id in (docker ps -q --filter "label=dumb-ideas.app")) { docker stop $id | Out-Null }

# App data volumes only. The proxy's volumes hold nothing worth keeping.
$volumes = docker volume ls -q --filter "label=com.docker.compose.project" | Where-Object { -not $_.StartsWith("proxy_") }
foreach ($v in $volumes) {
  Write-Host "Saving $v"
  docker run --rm -v "${v}:/data:ro" -v "${backup}:/backup" alpine tar czf "/backup/$v.tgz" -C /data .
  if ($LASTEXITCODE -ne 0) { Write-Host "!! $v was not saved"; exit 1 }
}
Write-Host ""
Write-Host "Saved to ${backup}:"
Get-ChildItem $backup | Format-Table Name, Length
Write-Host "The sites are now down until the WSL setup finishes."
