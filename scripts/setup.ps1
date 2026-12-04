# One-time setup on the Windows server. Run in PowerShell (not as admin):
#   irm https://raw.githubusercontent.com/Corndog55/dumb-ideas/main/scripts/setup.ps1 | iex
$ErrorActionPreference = "Stop"
$repo = "https://github.com/Corndog55/dumb-ideas.git"
$dir = Join-Path $HOME "dumb-ideas"

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements
  $env:Path += ";C:\Program Files\Git\cmd"
}
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  winget install --id Docker.DockerDesktop -e --accept-source-agreements --accept-package-agreements
  Write-Host "Docker Desktop installed. Restart Windows, open Docker Desktop once, then run this script again."
  return
}

if (-not (Test-Path $dir)) { git clone $repo $dir }
$envFile = Join-Path $dir "proxy\.env"
if (-not (Test-Path $envFile)) { Copy-Item (Join-Path $dir "proxy\.env.example") $envFile }

# Check GitHub every minute while you are signed in, and right after sign-in.
# deploy.ps1 also starts Docker Desktop and any stopped containers after a reboot.
# conhost --headless keeps a window from flashing every minute.
# Safe to run again: it replaces the task.
$taskArgs = "--headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File `"$dir\scripts\deploy.ps1`""
$action = New-ScheduledTaskAction -Execute "conhost.exe" -Argument $taskArgs
$triggers = @(
  (New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 1)),
  (New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME")
)
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
try {
  Register-ScheduledTask -TaskName "dumb-ideas-deploy" -Action $action -Trigger $triggers -Settings $settings -Force | Out-Null
} catch {
  # Some Windows setups only allow a sign-in trigger from an admin prompt. The every-minute
  # trigger alone still starts everything within a minute of sign-in.
  Register-ScheduledTask -TaskName "dumb-ideas-deploy" -Action $action -Trigger $triggers[0] -Settings $settings -Force | Out-Null
}

Write-Host ""
Write-Host "Done. Next:"
Write-Host "  1. notepad $envFile   (fill in DOMAIN and TUNNEL_TOKEN)"
Write-Host "  2. powershell -ExecutionPolicy Bypass -File $dir\scripts\deploy.ps1 -Force"
