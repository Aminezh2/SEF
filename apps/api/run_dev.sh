#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [[ ! -f ".env" ]]; then
  echo "Missing apps/api/.env. Copy from .env.example and set values."
  exit 1
fi

. .venv/bin/activate
export $(grep -v '^#' .env | xargs) || true

uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

