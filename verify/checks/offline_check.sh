#!/usr/bin/env bash
# offline_check.sh - build a commit from a clean clone and test it with no network.
#
# Usage:  bash verify/checks/offline_check.sh [--keep] <commit>
#
#   1. Clones this repo into a fresh temp folder and checks out <commit>.
#   2. Reads the READY: and TEST: lines from RUN.md.
#   3. Builds the image from the Dockerfile at the repo root.
#   4. Starts the container with --network none.
#   5. Runs READY: inside the container until it exits 0 (or times out).
#   6. Runs TEST: inside the container.
#
#   --keep   leave the container running afterwards (name is printed) for manual AC checks.
#
# Env:     READY_TIMEOUT  seconds to wait for READY: (default 90)
#
# Exit codes: 0 pass | 2 usage | 10 clone | 11 RUN.md | 12 build | 13 start | 14 not ready | 15 tests
#
# Generic on purpose: nothing in here is specific to any one job.

set -uo pipefail
export MSYS_NO_PATHCONV=1   # stop Git Bash on Windows from rewriting /paths in docker args

KEEP=0
if [[ "${1:-}" == "--keep" ]]; then KEEP=1; shift; fi
COMMIT="${1:-}"
if [[ -z "$COMMIT" ]]; then
  echo "usage: bash verify/checks/offline_check.sh [--keep] <commit>" >&2
  exit 2
fi
READY_TIMEOUT="${READY_TIMEOUT:-90}"

step() { printf '\n== %s ==\n' "$*"; }
fail() {
  local code="$1"; shift
  printf '\nRESULT: FAIL (exit %s) - %s\n' "$code" "$*"
  if [[ -n "${NAME:-}" ]] && docker inspect "$NAME" >/dev/null 2>&1; then
    printf '\n-- last 40 lines of container logs --\n'
    docker logs --tail 40 "$NAME" 2>&1
  fi
  exit "$code"
}

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "run this from inside the repo" >&2; exit 2; }
WORK="$(mktemp -d)"
# On Windows (Git Bash), turn /tmp/... into C:/... so git.exe and docker.exe see the same folder as bash.
if command -v cygpath >/dev/null 2>&1; then WORK="$(cygpath -m "$WORK")"; fi
SHORT=""
NAME=""

cleanup() {
  if [[ $KEEP -eq 0 && -n "$NAME" ]]; then docker rm -f "$NAME" >/dev/null 2>&1; fi
  rm -rf "$WORK"
}
trap cleanup EXIT

step "1/6 clean clone of $COMMIT"
git clone -q "$ROOT" "$WORK/src" || fail 10 "git clone failed"
git -C "$WORK/src" checkout -q "$COMMIT" || fail 10 "commit $COMMIT not found (is it committed?)"
SHORT="$(git -C "$WORK/src" rev-parse --short HEAD)"
IMAGE="df-check:$SHORT"
NAME="df-check-$SHORT"
echo "checked out $SHORT into a fresh temp folder"

step "2/6 read RUN.md"
[[ -f "$WORK/src/RUN.md" ]] || fail 11 "RUN.md missing"
READY_CMD="$(grep -m1 '^READY:' "$WORK/src/RUN.md" | sed -e 's/^READY:[[:space:]]*//' -e 's/\r$//')"
TEST_CMD="$(grep -m1 '^TEST:' "$WORK/src/RUN.md" | sed -e 's/^TEST:[[:space:]]*//' -e 's/\r$//')"
[[ -n "$READY_CMD" ]] || fail 11 "RUN.md has no 'READY:' line"
[[ -n "$TEST_CMD"  ]] || fail 11 "RUN.md has no 'TEST:' line"
echo "READY: $READY_CMD"
echo "TEST:  $TEST_CMD"

step "3/6 docker build"
[[ -f "$WORK/src/Dockerfile" ]] || fail 12 "no Dockerfile at repo root"
docker build -t "$IMAGE" "$WORK/src" || fail 12 "docker build failed"

step "4/6 start container with --network none"
docker rm -f "$NAME" >/dev/null 2>&1
docker run -d --name "$NAME" --network none "$IMAGE" >/dev/null || fail 13 "docker run failed"
echo "container: $NAME"

step "5/6 wait for READY (up to ${READY_TIMEOUT}s)"
elapsed=0
until docker exec "$NAME" sh -c "$READY_CMD" >/dev/null 2>&1; do
  running="$(docker inspect -f '{{.State.Running}}' "$NAME" 2>/dev/null)"
  [[ "$running" == "true" ]] || fail 13 "container exited before it was ready"
  (( elapsed >= READY_TIMEOUT )) && fail 14 "not ready after ${READY_TIMEOUT}s"
  sleep 1; elapsed=$((elapsed + 1))
done
echo "ready after ${elapsed}s"

step "6/6 run TEST inside the container"
docker exec "$NAME" sh -c "$TEST_CMD"
status=$?
[[ $status -eq 0 ]] || fail 15 "test command exited $status"

printf '\nRESULT: PASS - commit %s built from a clean clone and passed its tests with --network none\n' "$SHORT"
if [[ $KEEP -eq 1 ]]; then
  echo "container left running: $NAME   (remove with: docker rm -f $NAME)"
fi
exit 0
