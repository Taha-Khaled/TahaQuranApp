#!/usr/bin/env bash
# CI only: runs ./gradlew (from android/) and tees its output to a log. When Maven answers
# 429 (Too Many Requests) the run is retried, up to 3 attempts, waiting 60 s then 120 s.
# Any other failure fails at once.
# usage: bash ../scripts/ci-gradle.sh <log file> <gradle args...>
set -uo pipefail
log="$1"
shift
for attempt in 1 2 3; do
  ./gradlew "$@" --no-daemon 2>&1 | tee "$log"
  status=${PIPESTATUS[0]}
  [ "$status" -eq 0 ] && exit 0
  if [ "$attempt" -lt 3 ] && grep -qE "status code 429|429 Too Many Requests" "$log"; then
    wait=$((attempt * 60))
    echo "::warning::Maven answered 429; retrying in ${wait}s (attempt $((attempt + 1)) of 3)"
    sleep "$wait"
    continue
  fi
  exit "$status"
done
