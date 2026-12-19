#!/usr/bin/env bash
# s4_obj.sh - OBJ-4.1 estimate: world_4 quarters against the stage-4 starting policy and the service.
#
#   bash verify/checks/s4_obj.sh <commit> <POLICY_ENV> <tests-dir> [seeds] [profiles]
#     <POLICY_ENV>  starting-policy selector from stage-4/RUN.md, e.g. EXPOSURE_POLICY=baseline
#     <tests-dir>   folder holding world_4.py, world_3.py ... and held.py (the kickoff package's test folder)
#     [seeds]       default 1,2,3
#     [profiles]    default standard,shared,staggered,interrupted (world_4.PROFILES)
#
# Starting policy on :8081, the service (default policy) on :8080, both built from stage-4/ at <commit>.
# For each seed x profile obj_world.py plays World(make_quarter(seed, profile=P), Http(url), 4), audits it
# (world_4.audit), and prints start loss, own loss and held.quarter_score(own, start), plus per-endpoint times.
# Heavy: run only when no other check is running.
set -uo pipefail
SHA="$1"; POLICY_ENV="$2"; TESTS="$3"; SEEDS="${4:-1,2,3}"; PROFILES="${5:-standard,shared,staggered,interrupted}"
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
C=verify/checks
cleanup() { docker rm -f vo4 vo4s >/dev/null 2>&1; }
trap cleanup EXIT
IMG=$(bash $C/svc.sh build "$SHA" stage-4) || { echo "build failed: $IMG"; exit 1; }
bash $C/svc.sh start "$IMG" vo4 8080 | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG" vo4s 8081 -e "$POLICY_ENV" | grep -v '^curl' || exit 1
docker inspect -f '{{.Config.Env}}' vo4s
$PY -c "import sys; sys.path.insert(0, '$TESTS'); import world_4; print('world_4.PROFILES', world_4.PROFILES)"
$PY $C/obj_world.py --tests "$TESTS" --world world_4 --stage 4 --start http://127.0.0.1:8081 \
    --mine http://127.0.0.1:8080 --seeds "$SEEDS" --profiles "$PROFILES" --times
