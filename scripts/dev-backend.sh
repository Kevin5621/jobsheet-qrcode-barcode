#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
BACKEND_DIR="$ROOT_DIR/backend"

# Prefer a working local Go toolchain if it exists.
if command -v go >/dev/null 2>&1 && go version >/dev/null 2>&1; then
  cd "$BACKEND_DIR"
  if POSTGRES_HOST="${POSTGRES_HOST:-localhost}" \
     POSTGRES_PORT="${POSTGRES_PORT:-5432}" \
     POSTGRES_DB="${POSTGRES_DB:-salesview}" \
     POSTGRES_USER="${POSTGRES_USER:-salesview}" \
     POSTGRES_PASSWORD="${POSTGRES_PASSWORD:-salesview_secret}" \
     REDIS_HOST="${REDIS_HOST:-localhost}" \
     REDIS_PORT="${REDIS_PORT:-6379}" \
     REDIS_PASSWORD="${REDIS_PASSWORD:-redis_secret}" \
     go run ./cmd/server; then
    exit 0
  fi
fi

cd "$ROOT_DIR"
exec docker compose up --build backend
