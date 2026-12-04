# Starts Ubuntu (WSL) when Windows boots, before anyone signs in, and keeps it running.
# Docker and the deploy timer start inside it on their own.
# Run once in PowerShell as administrator, signed in as the Windows user that installed Ubuntu
# (WSL distros belong to one Windows user):
#   powershell -ExecutionPolicy Bypass -File C:\Users\<you>\dumb-ideas\scripts\windows-autostart.ps1
# Safe to run again: it replaces the task.
#
# No password is stored. The task uses "Run whether user is logged on or not" with
# "Do not store password" (logon type S4U). That works for WSL because it needs no network
# drives or other Windows sign-in resources.
param([string]$Distro = "Ubuntu")
$ErrorActionPreference = "Stop"

$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
  [Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) { Write-Host "Run this from PowerShell opened with Run as administrator."; exit 1 }

# sleep infinity keeps the distro alive; WSL shuts a distro down when nothing is running in it.
$wsl = Join-Path $env:WINDIR "System32\wsl.exe"
$action = New-ScheduledTaskAction -Execute $wsl -Argument "-d $Distro -u root --exec sleep infinity"
# At startup, and every 5 minutes in case WSL was shut down (a running copy is left alone).
$triggers = @(
  (New-ScheduledTaskTrigger -AtStartup),
  (New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 5))
)
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType S4U -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero) `
  -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
Register-ScheduledTask -TaskName "dumb-ideas-wsl" -Action $action -Trigger $triggers -Principal $principal `
  -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName "dumb-ideas-wsl"

# The old Docker Desktop deploy task, if it is still there.
if (Get-ScheduledTask -TaskName "dumb-ideas-deploy" -ErrorAction SilentlyContinue) {
  Unregister-ScheduledTask -TaskName "dumb-ideas-deploy" -Confirm:$false
}

Start-Sleep -Seconds 5
Get-ScheduledTask -TaskName "dumb-ideas-wsl" | Format-Table TaskName, State
Write-Host "State should say Running. Restart Windows to test: the sites come back in about 2 minutes, with nobody signed in."
