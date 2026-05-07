Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$sourceDir = Join-Path $projectRoot "extension"
$distDir = Join-Path $projectRoot "dist"
$tempPackagingRoot = Join-Path ([System.IO.Path]::GetTempPath()) "devsniff-packaging"
$stagingDir = Join-Path $distDir "extension-unpacked"
$zipPath = Join-Path $distDir "devsniff-extension.zip"

if (!(Test-Path -LiteralPath $sourceDir)) {
  throw "Extension directory not found: $sourceDir"
}

if (Test-Path -LiteralPath $zipPath) {
  try {
    Remove-Item -LiteralPath $zipPath -Force
  } catch {
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $zipPath = Join-Path $tempPackagingRoot "devsniff-extension-$timestamp.zip"
    Write-Warning "The default zip path is locked. Using $zipPath instead."
  }
}

New-Item -ItemType Directory -Path $distDir -Force | Out-Null
New-Item -ItemType Directory -Path $tempPackagingRoot -Force | Out-Null

if (Test-Path -LiteralPath $stagingDir) {
  try {
    Remove-Item -LiteralPath $stagingDir -Recurse -Force
  } catch {
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $stagingDir = Join-Path $tempPackagingRoot "extension-unpacked-$timestamp"
    Write-Warning "The default unpacked directory is locked. Using $stagingDir instead."
  }
}

New-Item -ItemType Directory -Path $stagingDir -Force | Out-Null

Get-ChildItem -LiteralPath $sourceDir -Force |
  Where-Object { $_.Name -ne "README.md" } |
  Copy-Item -Destination $stagingDir -Recurse -Force

$archiveEntries = Get-ChildItem -LiteralPath $sourceDir -Force |
  Where-Object { $_.Name -ne "README.md" } |
  Select-Object -ExpandProperty FullName

Compress-Archive -Path $archiveEntries -DestinationPath $zipPath -Force

Write-Host "Extension packaged successfully:"
Write-Host "  Unpacked: $stagingDir"
Write-Host "  Zip:      $zipPath"
