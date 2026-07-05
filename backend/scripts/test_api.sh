#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:5000}"
VIDEO_PATH="${1:-}"

if [[ -z "${VIDEO_PATH}" ]]; then
  echo "Usage: $0 /path/to/video.mp4"
  exit 1
fi

if [[ ! -f "${VIDEO_PATH}" ]]; then
  echo "Error: file not found: ${VIDEO_PATH}"
  exit 1
fi

echo "==> Create transcript job"
CREATE_RESPONSE=$(curl -sS -X POST "${BASE_URL}/api/transcripts" \
  -F "video=@${VIDEO_PATH};type=video/mp4")
echo "${CREATE_RESPONSE}"

JOB_ID=$(python3 -c 'import json,sys; print(json.load(sys.stdin)["jobId"])' <<< "${CREATE_RESPONSE}")

echo "==> Poll job status: ${JOB_ID}"
while true; do
  STATUS_RESPONSE=$(curl -sS "${BASE_URL}/api/transcripts/${JOB_ID}")
  echo "${STATUS_RESPONSE}"

  STATUS=$(python3 -c 'import json,sys; print(json.load(sys.stdin)["status"])' <<< "${STATUS_RESPONSE}")

  if [[ "${STATUS}" == "completed" || "${STATUS}" == "failed" ]]; then
    break
  fi

  sleep 2
done

if [[ "${STATUS}" == "completed" ]]; then
  echo "==> Fetch result"
  curl -sS "${BASE_URL}/api/transcripts/${JOB_ID}/result"
  echo ""
fi
