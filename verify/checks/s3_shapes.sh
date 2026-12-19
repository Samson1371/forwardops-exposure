#!/usr/bin/env bash
# s3_shapes.sh - AC-3.16b families (2) and (3) and AC-3.18 in flight, over HTTP in the container, one container at a time.
#   bash verify/checks/s3_shapes.sh <image> <POLICY_ENV> <outdir>
# Default policy: N=29 chains; dead-end and closing fleets at slots 1000/30/5/4/2; dense W=5/20/50 seed 1 and W=50
# seeds 2-4; 1 plan + 49 reads on the slowest shapes. Starting policy (notes for families 2-3 under the ruling): N=29
# chains and the same fleets, client timeout 120 s.
set -u
IMG="$1"; POLICY_ENV="$2"; OUT="$3"
PY="${PY:-$HOME/harness-venv/bin/python}"; C=verify/checks
DEAD="1:99:1;1:99:30;1:40:30;1:40:1;10:10:30;30:10:30;300:10:30;300:2:30;300:99:30"
CLOSE="300:99:30:closes;300:99:5:closes;300:99:30:lock;300:99:30:lastonly;300:99:30:firstonly;30:99:30:closes;300:20:30:closes;1:99:30:lock;1:99:1:lastonly"
cd "$(git rev-parse --show-toplevel)" || exit 2
mkdir -p "$OUT"
start() { docker rm -f vsh >/dev/null 2>&1; bash $C/svc.sh start "$IMG" vsh 18092 "$@" | grep -v '^curl'; }
B=http://127.0.0.1:18092
start
$PY $C/s3_chain.py --base $B --label weighted --out "$OUT/chain-weighted.md"; echo "chain weighted exit $?"
$PY $C/s3_chain.py --base $B --label weighted --fleet "$DEAD" --out "$OUT/fleet-dead-weighted.md"; echo "fleet dead weighted exit $?"
$PY $C/s3_chain.py --base $B --label weighted --fleet "$CLOSE" --slots 1000,30,5,4,2 --timeout 120 \
    --out "$OUT/fleet-close-weighted.md"; echo "fleet close weighted exit $?"
$PY $C/s3_chain.py --base $B --label weighted --dense 5,20,50 --seeds 1 --timeout 120 --out "$OUT/dense-weighted.md"
echo "dense weighted exit $?"
$PY $C/s3_chain.py --base $B --label weighted --dense 50 --seeds 2,3,4 --timeout 120 --out "$OUT/dense50-weighted.md"
echo "dense50 weighted exit $?"
$PY $C/s3_chain.py --base $B --label weighted --fleet "300:99:30:closes;300:99:5:closes" --slots 5 --conc --timeout 120 \
    --out "$OUT/conc-fleet-weighted.md"; echo "conc fleet weighted exit $?"
$PY $C/s3_chain.py --base $B --label weighted --dense 20,50 --seeds 1 --slots 1000 --conc --timeout 120 \
    --out "$OUT/conc-dense-weighted.md"; echo "conc dense weighted exit $?"
start -e "$POLICY_ENV"
$PY $C/s3_chain.py --base $B --label baseline --out "$OUT/chain-baseline.md"; echo "chain baseline exit $?"
$PY $C/s3_chain.py --base $B --label baseline --fleet "$DEAD" --timeout 120 --out "$OUT/fleet-dead-baseline.md"
echo "fleet dead baseline exit $?"
$PY $C/s3_chain.py --base $B --label baseline --fleet "$CLOSE" --slots 1000,30,5,4,2 --timeout 120 \
    --out "$OUT/fleet-close-baseline.md"; echo "fleet close baseline exit $?"
docker rm -f vsh >/dev/null 2>&1
