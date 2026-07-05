#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:8000}"
VIDEO_PATH="${1:-}"

echo "==> Health check"
curl -s "${BASE_URL}/health"
echo ""

if [[ -z "${VIDEO_PATH}" ]]; then
  echo "Usage: $0 /path/to/sample.mp4"
  exit 1
fi

if [[ ! -f "${VIDEO_PATH}" ]]; then
  echo "Error: file not found: ${VIDEO_PATH}"
  exit 1
fi

echo "==> Transcribe: ${VIDEO_PATH}"
echo "    (large-v3 on CPU can take several minutes — please wait)"
curl -sS -X POST "${BASE_URL}/transcript/" -F "video=@${VIDEO_PATH};type=video/mp4"
echo ""
