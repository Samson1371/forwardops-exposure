#!/usr/bin/env bash
# s4_rest.sh - the heavy stage-4 runs after s4_run.sh's default-policy load, one after another, detachable.
#
#   setsid nohup bash verify/checks/s4_rest.sh <commit> <POLICY_ENV> <tests-dir> <outdir> [seeds] > log 2>&1 &
#
# 1. s4_load.py on a fresh starting-policy container (AC-4.22 "the starting policy on full-volume quarters"), :28081
# 2. s3_shapes.sh on the stage-4 image (AC-4.22 "plans of the AC-3.16b families ... the default policy on every
#    family"; the starting-policy part is informational), :18092
# 3. s4_obj.sh (OBJ-4.1, world_4 every profile, seeds default 201,202,203), :8080 / :8081
# Writes <outdir>/rest.done when finished.
set -u
SHA="$1"; POLICY_ENV="$2"; TESTS="$3"; OUT="$4"; SEEDS="${5:-201,202,203}"
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
C=verify/checks
mkdir -p "$OUT"
rm -f "$OUT/rest.done"
IMG=$(bash $C/svc.sh build "$SHA" stage-4) || { echo "build failed: $IMG"; exit 1; }
echo "image $IMG  $(date +%T)"
docker rm -f vs4s >/dev/null 2>&1
bash $C/svc.sh start "$IMG" vs4s 28081 -e "$POLICY_ENV" | grep -v '^curl'
docker inspect -f '{{.Config.Env}}' vs4s
# START_LOAD_ARGS e.g. "--rule4-sample 0": the oracle's rule-4 search dominates wall time on this policy
$PY $C/s4_load.py --base http://127.0.0.1:28081 --container vs4s ${START_LOAD_ARGS:-} --out "$OUT/s4_load_start.md" \
    > "$OUT/s4_load_start.log" 2>&1
echo "s4_load (starting policy) exit $?  $(date +%T)"
docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' vs4s >> "$OUT/s4_load_start.log"
docker rm -f vs4s >/dev/null 2>&1
bash $C/s3_shapes.sh "$IMG" "$POLICY_ENV" "$OUT/shapes" > "$OUT/shapes.log" 2>&1
echo "s3_shapes exit $?  $(date +%T)"
bash $C/s4_obj.sh "$SHA" "$POLICY_ENV" "$TESTS" "$SEEDS" > "$OUT/obj-4-1.txt" 2>&1
echo "s4_obj exit $?  $(date +%T)"
date +%T > "$OUT/rest.done"
