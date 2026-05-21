# Wish Island — Windows 一键启动包装
# 等价于 README.md 的 4 步启动协议。
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot

Write-Host "[1/4] pnpm install ..." -ForegroundColor Cyan
Push-Location $root
pnpm install

Write-Host "[2/4] python venv + pip install ..." -ForegroundColor Cyan
if (-not (Test-Path "$root\.venv")) {
    python -m venv "$root\.venv"
}
& "$root\.venv\Scripts\python.exe" -m pip install --upgrade pip
& "$root\.venv\Scripts\python.exe" -m pip install -e "$root\apps\api"

Write-Host "[3/4] copy .env.example ..." -ForegroundColor Cyan
if (-not (Test-Path "$root\apps\web\.env.local")) {
    Copy-Item "$root\apps\web\.env.example" "$root\apps\web\.env.local"
}
if (-not (Test-Path "$root\apps\api\.env")) {
    Copy-Item "$root\apps\api\.env.example" "$root\apps\api\.env"
}

Write-Host "[4/4] pnpm dev (concurrently web + api) ..." -ForegroundColor Cyan
$env:PATH = "$root\.venv\Scripts;$env:PATH"
pnpm dev

Pop-Location
