#!/usr/bin/env bash
# s2_obj.sh - OBJ-2.1 estimate: world_2 quarters against the stage-2 starting policy and the service.
#
#   bash verify/checks/s2_obj.sh <commit> <POLICY_ENV> <tests-dir> [seeds]
#     <POLICY_ENV>  starting-policy selector from stage-2/RUN.md, e.g. EXPOSURE_POLICY=baseline
#     <tests-dir>   folder holding world_2.py and held.py (the kickoff package's test folder)
#     [seeds]       default 1,2,3,4,5,11,12,13,14,15
#
# Starting policy on :8081, the service (default policy) on :8080, both built from stage-2/ at <commit>.
# For each seed obj_world.py plays World(make_quarter(seed), Http(url), 2), audits it, and prints start
# loss, own loss and held.quarter_score(own, start). Heavy: run only when no other check is running.
set -uo pipefail
SHA="$1"; POLICY_ENV="$2"; TESTS="$3"; SEEDS="${4:-1,2,3,4,5,11,12,13,14,15}"
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
C=verify/checks
cleanup() { docker rm -f vo2 vo2s >/dev/null 2>&1; }
trap cleanup EXIT
IMG=$(bash $C/svc.sh build "$SHA" stage-2) || { echo "build failed: $IMG"; exit 1; }
bash $C/svc.sh start "$IMG" vo2 8080 | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG" vo2s 8081 -e "$POLICY_ENV" | grep -v '^curl' || exit 1
docker inspect -f '{{.Config.Env}}' vo2s
$PY $C/obj_world.py --tests "$TESTS" --world world_2 --stage 2 --start http://127.0.0.1:8081 \
    --mine http://127.0.0.1:8080 --seeds "$SEEDS"
