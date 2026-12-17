#!/usr/bin/env bash
# s2_run.sh - the Verifier's own stage-2 checks for one commit, from a clean build.
#
#   bash verify/checks/s2_run.sh <commit> <POLICY_ENV> <outdir> [steps]
#     <POLICY_ENV>  the starting-policy selector documented in stage-2/RUN.md, e.g. EXPOSURE_POLICY=baseline
#
# Builds stage-2/ at <commit> and stage-1/ at tag stage-1-pass (svc.sh), then runs, one after another:
#   s2_selftest.py                      oracle vs the spec tables (no service)
#   s1_ac.py --stage2-compat            earlier (stage-1) ACs against stage 2
#   s2_ac.py (all groups)               AC-2.1..2.26, 2.35, 2.37, 2.38 (start-policy instance, stage-1 service)
#   s2_dash.py                          AC-2.27..2.34 in headless Chromium
#   s2_load.py (180 days, full volume)  AC-2.36 (+ SIGKILL at volume), with only the main container running
# Containers: vs2 :18080 (default policy), vs2s :18081 (starting policy), vs1 :18082 (stage-1-pass).
# Everything it started is removed at the end. Run inside WSL from the result repository.
set -uo pipefail
SHA="$1"; POLICY_ENV="$2"; OUT="$3"; STEPS="${4:-300}"
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
mkdir -p "$OUT"
C=verify/checks
cleanup() { for n in vs2 vs2s vs1; do docker rm -f "$n" >/dev/null 2>&1; done; }
trap cleanup EXIT
IMG=$(bash $C/svc.sh build "$SHA" stage-2) || { echo "stage-2 build failed: $IMG"; exit 1; }
IMG1=$(bash $C/svc.sh build stage-1-pass stage-1) || { echo "stage-1 build failed: $IMG1"; exit 1; }
echo "images $IMG $IMG1"
bash $C/svc.sh start "$IMG" vs2 18080 | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG" vs2s 18081 -e "$POLICY_ENV" | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG1" vs1 18082 | grep -v '^curl' || exit 1
docker inspect -f '{{.Config.Env}}' vs2s
$PY $C/s2_selftest.py > "$OUT/selftest.log" 2>&1; echo "selftest exit $?"
$PY $C/s1_ac.py --stage2-compat --base http://127.0.0.1:18080 --container vs2 --seeds 4 --steps "$STEPS" \
    --out "$OUT/s1_ac_compat.md" > "$OUT/s1_ac_compat.log" 2>&1; echo "s1_ac --stage2-compat exit $?"
$PY $C/s2_ac.py --base http://127.0.0.1:18080 --container vs2 --start-base http://127.0.0.1:18081 \
    --s1-base http://127.0.0.1:18082 --seeds 4 --steps "$STEPS" --out "$OUT/s2_ac.md" > "$OUT/s2_ac.log" 2>&1
echo "s2_ac exit $?"
$PY $C/s2_dash.py --base http://127.0.0.1:18080 --out "$OUT/s2_dash.md" > "$OUT/s2_dash.log" 2>&1
echo "s2_dash exit $?"
docker rm -f vs2s vs1 >/dev/null 2>&1
$PY $C/s2_load.py --base http://127.0.0.1:18080 --container vs2 --out "$OUT/s2_load.md" > "$OUT/s2_load.log" 2>&1
echo "s2_load exit $?"
docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' vs2 >> "$OUT/s2_load.log"
grep -hE "^\s+FAIL|^AC-[0-9.]+ +FAIL|rows" "$OUT"/*.log | head -80
