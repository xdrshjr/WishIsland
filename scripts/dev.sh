#!/usr/bin/env bash
# Wish Island — macOS/Linux 一键启动包装
# 等价于 README.md 的 4 步启动协议。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "[1/4] pnpm install ..."
cd "$ROOT"
pnpm install

echo "[2/4] python venv + pip install ..."
if [ ! -d "$ROOT/.venv" ]; then
  python3 -m venv "$ROOT/.venv"
fi
# shellcheck disable=SC1091
source "$ROOT/.venv/bin/activate"
pip install --upgrade pip
pip install -e "$ROOT/apps/api"

echo "[3/4] copy .env.example ..."
[ -f "$ROOT/apps/web/.env.local" ] || cp "$ROOT/apps/web/.env.example" "$ROOT/apps/web/.env.local"
[ -f "$ROOT/apps/api/.env" ] || cp "$ROOT/apps/api/.env.example" "$ROOT/apps/api/.env"

echo "[4/4] pnpm dev (concurrently web + api) ..."
pnpm dev
