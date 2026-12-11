<#
.SYNOPSIS
  Link all skills in this repository into ~/.agents/skills using standard directory SymbolicLinks.
  Falls back to Windows Junction only when Developer Mode is disabled and no Admin privileges exist.

.EXAMPLE
  .\scripts\link-skills.ps1
  .\scripts\link-skills.ps1 -ForceReplace
  .\scripts\link-skills.ps1 -StatusOnly
#>
[CmdletBinding()]
param(
  [string]$TargetRoot = (Join-Path $HOME '.agents\skills'),
  [switch]$ForceReplace,
  [switch]$StatusOnly
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$SkillsSource = Join-Path $RepoRoot 'skills'

if (-not (Test-Path $SkillsSource)) {
  throw "Skills source directory not found: $SkillsSource"
}

$skillDirs = Get-ChildItem -Path $SkillsSource -Directory | Where-Object {
  Test-Path (Join-Path $_.FullName 'SKILL.md')
} | Sort-Object Name

if ($StatusOnly) {
  foreach ($s in $skillDirs) {
    $dst = Join-Path $TargetRoot $s.Name
    if (-not (Test-Path $dst)) {
      Write-Output ("{0,-28} MISSING" -f $s.Name)
      continue
    }
    $item = Get-Item $dst -Force
    $lt = if ($item.LinkType) { $item.LinkType } else { 'DIR (copy)' }
    $tgt = if ($item.Target) { ($item.Target -join ', ') } else { '-' }
    Write-Output ("{0,-28} {1,-14} -> {2}" -f $s.Name, $lt, $tgt)
  }
  exit 0
}

if (-not (Test-Path $TargetRoot)) {
  New-Item -ItemType Directory -Path $TargetRoot -Force | Out-Null
}

function Remove-LinkSafely([string]$LinkPath) {
  # In Windows PowerShell 5.1, NEVER use Remove-Item -Recurse on a symlink/junction.
  $item = Get-Item $LinkPath -Force
  if ($item.LinkType) {
    cmd /c rmdir "$LinkPath" | Out-Null
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to remove existing link: $LinkPath"
    }
    return
  }
  Remove-Item -Path $LinkPath -Recurse -Force
}

foreach ($s in $skillDirs) {
  $src = $s.FullName
  $dst = Join-Path $TargetRoot $s.Name

  if (Test-Path $dst) {
    $existing = Get-Item $dst -Force
    if ($existing.LinkType) {
      $currentTarget = ($existing.Target -join '')
      if ($existing.LinkType -eq 'SymbolicLink' -and $currentTarget.TrimEnd('\') -ieq $src.TrimEnd('\')) {
        Write-Output "[OK]      $($s.Name) (SymbolicLink -> $src)"
        continue
      }
      Remove-LinkSafely $dst
    } elseif ($ForceReplace) {
      Remove-LinkSafely $dst
    } else {
      Write-Warning "[SKIP]    $($s.Name) already exists as a real directory at $dst (use -ForceReplace to replace with symlink)"
      continue
    }
  }

  # Note: Windows PowerShell 5.1's `New-Item -ItemType SymbolicLink` requires elevation
  # even with Developer Mode enabled, whereas `cmd /c mklink /D` respects Developer Mode.
  cmd /c mklink /D "$dst" "$src" 2>$null | Out-Null
  if ($LASTEXITCODE -eq 0) {
    Write-Output "[LINKED]  $($s.Name) (SymbolicLink -> $src)"
  } else {
    # Fallback to Junction when Windows Developer Mode is disabled and not elevated
    cmd /c mklink /J "$dst" "$src" | Out-Null
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to link $($s.Name): $dst -> $src"
    }
    Write-Warning "[FALLBACK] $($s.Name) linked as Junction -> $src (enable Windows Developer Mode and re-run to use SymbolicLink)"
  }
}
