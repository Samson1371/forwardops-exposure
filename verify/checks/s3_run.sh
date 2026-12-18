#!/usr/bin/env bash
# s3_run.sh - the Verifier's own stage-3 checks for one commit, from a clean build.
#
#   bash verify/checks/s3_run.sh <commit> <POLICY_ENV> <outdir> [steps]
#     <POLICY_ENV>  the starting-policy selector documented in stage-3/RUN.md, e.g. EXPOSURE_POLICY=baseline
#
# Builds stage-3/ at <commit>, stage-2/ at tag stage-2-pass and stage-1/ at tag stage-1-pass (svc.sh), then
# runs, one after another:
#   s3_selftest.py                              oracle vs the spec's examples (no service)
#   s1_ac.py --stage2-compat --stage3-compat    earlier stage-1 ACs (not superseded) against stage 3
#   s2_ac.py --stage3-compat (not group start)  earlier stage-2 ACs (AC-2.35 superseded by AC-3.15)
#   s3_ac.py (all groups)                       AC-3.1..3.15, 3.17, 3.18 (start-policy instance, stage-2/1 services)
#   s2_dash.py                                  dashboard ACs AC-2.27..2.34 (unchanged)
#   s3_load.py (180 days, full volume)          AC-3.16 (+ SIGKILL at volume), only the main container running
# Containers: vs3 :18080 (default policy), vs3s :18081 (starting policy), vs2 :18082 (stage-2-pass),
# vs1 :18083 (stage-1-pass). Everything it started is removed at the end. Run inside WSL from the result repo.
set -uo pipefail
SHA="$1"; POLICY_ENV="$2"; OUT="$3"; STEPS="${4:-250}"
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
mkdir -p "$OUT"
C=verify/checks
cleanup() { for n in vs3 vs3s vs2 vs1; do docker rm -f "$n" >/dev/null 2>&1; done; }
trap cleanup EXIT
IMG=$(bash $C/svc.sh build "$SHA" stage-3) || { echo "stage-3 build failed: $IMG"; exit 1; }
IMG2=$(bash $C/svc.sh build stage-2-pass stage-2) || { echo "stage-2 build failed: $IMG2"; exit 1; }
IMG1=$(bash $C/svc.sh build stage-1-pass stage-1) || { echo "stage-1 build failed: $IMG1"; exit 1; }
echo "images $IMG $IMG2 $IMG1"
bash $C/svc.sh start "$IMG" vs3 18080 | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG" vs3s 18081 -e "$POLICY_ENV" | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG2" vs2 18082 | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG1" vs1 18083 | grep -v '^curl' || exit 1
docker inspect -f '{{.Config.Env}}' vs3s
$PY $C/s3_selftest.py > "$OUT/selftest.log" 2>&1; echo "selftest exit $?"
$PY $C/s1_ac.py --stage2-compat --stage3-compat --base http://127.0.0.1:18080 --container vs3 --seeds 4 \
    --steps 300 --out "$OUT/s1_ac_compat.md" > "$OUT/s1_ac_compat.log" 2>&1; echo "s1_ac compat exit $?"
$PY $C/s2_ac.py --stage3-compat --base http://127.0.0.1:18080 --container vs3 --s1-base http://127.0.0.1:18083 \
    --groups eco,vvalid,vorder,text,slots,yank,freeze,model,import1,export2,restart,conc --seeds 4 --steps 300 \
    --out "$OUT/s2_ac_compat.md" > "$OUT/s2_ac_compat.log" 2>&1; echo "s2_ac compat exit $?"
$PY $C/s3_ac.py --base http://127.0.0.1:18080 --container vs3 --start-base http://127.0.0.1:18081 \
    --s2-base http://127.0.0.1:18082 --s1-base http://127.0.0.1:18083 --seeds 4 --steps "$STEPS" \
    --out "$OUT/s3_ac.md" > "$OUT/s3_ac.log" 2>&1; echo "s3_ac exit $?"
$PY $C/s2_dash.py --base http://127.0.0.1:18080 --out "$OUT/s2_dash.md" > "$OUT/s2_dash.log" 2>&1
echo "s2_dash exit $?"
docker rm -f vs3s vs2 vs1 >/dev/null 2>&1
$PY $C/s3_load.py --base http://127.0.0.1:18080 --container vs3 --out "$OUT/s3_load.md" > "$OUT/s3_load.log" 2>&1
echo "s3_load exit $?"
docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' vs3 >> "$OUT/s3_load.log"
grep -hE "^\s+FAIL|^AC-[0-9.]+ +FAIL|rows" "$OUT"/*.log | head -80
