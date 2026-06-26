#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
BACKEND_DIR="$ROOT_DIR/backend"

if command -v go >/dev/null 2>&1 && go version >/dev/null 2>&1; then
  cd "$BACKEND_DIR"
  if go build ./cmd/server; then
    exit 0
  fi
fi

cd "$ROOT_DIR"
exec docker compose build backend
