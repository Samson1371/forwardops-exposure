#!/usr/bin/env bash
# s4_margin.sh - repeat the stage-4 measurements that came closest to their limits, within the stated sizes.
#
#   bash verify/checks/s4_margin.sh <image> <POLICY_ENV> <outdir> [rounds]
#
# 1. Dense family (3), W=50 seeds 1-4, slots 1000, default policy: [rounds] repeats (AC-4.22 / AC-3.16b, 1 s).
# 2. Full-volume load on each policy with 10 imports of the volume export (AC-4.22, import within 10 s);
#    rule-4 sampling off (rule 3 is still checked on every plan).
set -u
IMG="$1"; POLICY_ENV="$2"; OUT="$3"; ROUNDS="${4:-3}"
PY="${PY:-$HOME/harness-venv/bin/python}"; C=verify/checks
cd "$(git rev-parse --show-toplevel)" || exit 2
mkdir -p "$OUT"
start() { docker rm -f "$1" >/dev/null 2>&1; bash $C/svc.sh start "$IMG" "$1" "$2" "${@:3}" | grep -v '^curl'; }
start vsh 18092
for i in $(seq 1 "$ROUNDS"); do
  $PY $C/s3_chain.py --base http://127.0.0.1:18092 --label weighted --dense 50 --seeds 1,2,3,4 --slots 1000 \
      --timeout 120 --out "$OUT/dense50-r$i.md" > "$OUT/dense50-r$i.log" 2>&1
  echo "dense50 round $i exit $?  $(date +%T)"
done
docker rm -f vsh >/dev/null 2>&1
start vm4 28080
$PY $C/s4_load.py --base http://127.0.0.1:28080 --container vm4 --rule4-sample 0 --import-repeats 10 --seed 23 \
    --out "$OUT/load-default-imports.md" > "$OUT/load-default-imports.log" 2>&1
echo "load default imports exit $?  $(date +%T)"
docker rm -f vm4 >/dev/null 2>&1
start vm4s 28081 -e "$POLICY_ENV"
$PY $C/s4_load.py --base http://127.0.0.1:28081 --container vm4s --rule4-sample 0 --import-repeats 10 --seed 17 \
    --out "$OUT/load-start-imports.md" > "$OUT/load-start-imports.log" 2>&1
echo "load start imports exit $?  $(date +%T)"
docker rm -f vm4s >/dev/null 2>&1
date +%T > "$OUT/margin.done"
