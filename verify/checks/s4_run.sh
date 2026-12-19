#!/usr/bin/env bash
# s4_run.sh - the Verifier's own stage-4 checks for one commit, from a clean build.
#
#   bash verify/checks/s4_run.sh <commit> <POLICY_ENV> <outdir> [steps]
#     <POLICY_ENV>  the starting-policy selector documented in stage-4/RUN.md, e.g. EXPOSURE_POLICY=baseline
#
# Builds stage-4/ at <commit>, stage-3/ at tag stage-3-pass, stage-2/ at stage-2-pass, stage-1/ at stage-1-pass
# (svc.sh), then runs one after another:
#   s4_selftest.py                                         oracle cases + incremental == fresh replay (no service)
#   s1_ac.py --stage2-compat --stage3-compat --stage4-compat   earlier stage-1 ACs (not superseded)
#   s2_ac.py --stage3-compat --stage4-compat (not start)    earlier stage-2 ACs
#   s3_ac.py --stage4-compat (not start)                    earlier stage-3 ACs (AC-3.15 superseded by AC-4.21)
#   s2_dash.py --stage4-compat                              dashboard ACs AC-2.27..2.34 (unchanged)
#   s4_ac.py (all groups)                                   AC-4.1..4.21, 4.23, 4.24
#   s4_load.py (180 days, full volume, SIGKILL at volume)   AC-4.22 (+4.14, 4.18, 4.23 at volume), default policy (vs4)
#   s4_load.py again on a fresh starting-policy container   AC-4.22 "the starting policy on full-volume quarters" (vs4s)
# Containers (PORT0 default 18080): vs4 :PORT0 (default policy), vs4s :PORT0+1 (starting policy),
# vs3 :PORT0+2 (stage-3-pass), vs2 :PORT0+3 (stage-2-pass), vs1 :PORT0+4 (stage-1-pass).
# All removed at the end. Run inside WSL from the result repo.
set -uo pipefail
SHA="$1"; POLICY_ENV="$2"; OUT="$3"; STEPS="${4:-250}"
P0="${PORT0:-18080}"   # first of five host ports; PORT0=28080 moves them all
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
mkdir -p "$OUT"
C=verify/checks
cleanup() { for n in vs4 vs4s vs3 vs2 vs1; do docker rm -f "$n" >/dev/null 2>&1; done; }
trap cleanup EXIT
IMG=$(bash $C/svc.sh build "$SHA" stage-4) || { echo "stage-4 build failed: $IMG"; exit 1; }
IMG3=$(bash $C/svc.sh build stage-3-pass stage-3) || { echo "stage-3 build failed: $IMG3"; exit 1; }
IMG2=$(bash $C/svc.sh build stage-2-pass stage-2) || { echo "stage-2 build failed: $IMG2"; exit 1; }
IMG1=$(bash $C/svc.sh build stage-1-pass stage-1) || { echo "stage-1 build failed: $IMG1"; exit 1; }
echo "images $IMG $IMG3 $IMG2 $IMG1"
bash $C/svc.sh start "$IMG" vs4 $P0 | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG" vs4s $((P0+1)) -e "$POLICY_ENV" | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG3" vs3 $((P0+2)) | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG2" vs2 $((P0+3)) | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG1" vs1 $((P0+4)) | grep -v '^curl' || exit 1
docker inspect -f '{{.Config.Env}}' vs4s
B=http://127.0.0.1:$P0
S4=http://127.0.0.1:$((P0+1)); S3=http://127.0.0.1:$((P0+2)); S2=http://127.0.0.1:$((P0+3)); S1=http://127.0.0.1:$((P0+4))
$PY $C/s4_selftest.py > "$OUT/selftest.log" 2>&1; echo "selftest exit $?"
$PY $C/s1_ac.py --stage2-compat --stage3-compat --stage4-compat --base $B --container vs4 --seeds 4 \
    --steps 300 --out "$OUT/s1_ac_compat.md" > "$OUT/s1_ac_compat.log" 2>&1; echo "s1_ac compat exit $?"
$PY $C/s2_ac.py --stage3-compat --stage4-compat --base $B --container vs4 --s1-base $S1 \
    --groups eco,vvalid,vorder,text,slots,yank,freeze,model,import1,export2,restart,conc --seeds 4 --steps 300 \
    --out "$OUT/s2_ac_compat.md" > "$OUT/s2_ac_compat.log" 2>&1; echo "s2_ac compat exit $?"
$PY $C/s3_ac.py --stage4-compat --base $B --container vs4 --s2-base $S2 \
    --s1-base $S1 --groups req,via,rules,asof,model,import2,import1,export3,restart,conc \
    --seeds 4 --steps "$STEPS" --out "$OUT/s3_ac_compat.md" > "$OUT/s3_ac_compat.log" 2>&1
echo "s3_ac compat exit $?"
$PY $C/s2_dash.py --stage4-compat --base $B --out "$OUT/s2_dash.md" > "$OUT/s2_dash.log" 2>&1
echo "s2_dash exit $?"
$PY $C/s4_ac.py --base $B --container vs4 --start-base $S4 --s3-base $S3 \
    --s2-base $S2 --s1-base $S1 --seeds 4 --steps "$STEPS" \
    --out "$OUT/s4_ac.md" > "$OUT/s4_ac.log" 2>&1; echo "s4_ac exit $?"
docker rm -f vs4s vs3 vs2 vs1 >/dev/null 2>&1
$PY $C/s4_load.py --base $B --container vs4 --out "$OUT/s4_load.md" > "$OUT/s4_load.log" 2>&1
echo "s4_load exit $?"
docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' vs4 >> "$OUT/s4_load.log"
docker rm -f vs4 >/dev/null 2>&1
bash $C/svc.sh start "$IMG" vs4s $((P0+1)) -e "$POLICY_ENV" | grep -v '^curl' || exit 1
$PY $C/s4_load.py --base $S4 --container vs4s ${START_LOAD_ARGS:-} --out "$OUT/s4_load_start.md" > "$OUT/s4_load_start.log" 2>&1
echo "s4_load (starting policy) exit $?"
docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' vs4s >> "$OUT/s4_load_start.log"
grep -hE "^\s+FAIL|^AC-[0-9.]+ +FAIL|^SETUP +FAIL|rows" "$OUT"/*.log | head -80
