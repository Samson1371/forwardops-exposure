#!/usr/bin/env bash
# s3_obj.sh - OBJ-3.1 estimate: world_3 quarters against the stage-3 starting policy and the service.
#
#   bash verify/checks/s3_obj.sh <commit> <POLICY_ENV> <tests-dir> [seeds] [profiles]
#     <POLICY_ENV>  starting-policy selector from stage-3/RUN.md, e.g. EXPOSURE_POLICY=baseline
#     <tests-dir>   folder holding world_3.py and held.py (the kickoff package's test folder)
#     [seeds]       default 1,2,3
#     [profiles]    default standard,shared,staggered (world_3.PROFILES)
#
# Starting policy on :8081, the service (default policy) on :8080, both built from stage-3/ at <commit>.
# For each seed x profile obj_world.py plays World(make_quarter(seed, profile=P), Http(url), 3), audits it
# (world_3.audit: incl. as_of reads of past days), and prints start loss, own loss and
# held.quarter_score(own, start). Heavy: run only when no other check is running.
set -uo pipefail
SHA="$1"; POLICY_ENV="$2"; TESTS="$3"; SEEDS="${4:-1,2,3}"; PROFILES="${5:-standard,shared,staggered}"
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
C=verify/checks
cleanup() { docker rm -f vo3 vo3s >/dev/null 2>&1; }
trap cleanup EXIT
IMG=$(bash $C/svc.sh build "$SHA" stage-3) || { echo "build failed: $IMG"; exit 1; }
bash $C/svc.sh start "$IMG" vo3 8080 | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG" vo3s 8081 -e "$POLICY_ENV" | grep -v '^curl' || exit 1
docker inspect -f '{{.Config.Env}}' vo3s
$PY $C/obj_world.py --tests "$TESTS" --world world_3 --stage 3 --start http://127.0.0.1:8081 \
    --mine http://127.0.0.1:8080 --seeds "$SEEDS" --profiles "$PROFILES" --times
