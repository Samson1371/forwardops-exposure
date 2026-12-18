#!/usr/bin/env bash
# s3_dense.sh - AC-3.16b family (3) dense random graphs over HTTP in the container, both policies, one at a time.
#   bash verify/checks/s3_dense.sh <image> <POLICY_ENV> <outdir> [widths] [seeds]
set -u
IMG="$1"; POLICY_ENV="$2"; OUT="$3"; WS="${4:-5,20,50}"; SEEDS="${5:-1}"
PY="${PY:-$HOME/harness-venv/bin/python}"; C=verify/checks
cd "$(git rev-parse --show-toplevel)" || exit 2
mkdir -p "$OUT"
for pol in weighted baseline; do
  docker rm -f vde >/dev/null 2>&1
  if [ "$pol" = baseline ]; then bash $C/svc.sh start "$IMG" vde 18091 -e "$POLICY_ENV" | grep -v '^curl'
  else bash $C/svc.sh start "$IMG" vde 18091 | grep -v '^curl'; fi
  $PY $C/s3_chain.py --base http://127.0.0.1:18091 --label "$pol" --dense "$WS" --seeds "$SEEDS" --timeout 600 \
      --out "$OUT/dense-$pol.md"; echo "dense $pol exit $?"
  $PY $C/s3_chain.py --base http://127.0.0.1:18091 --label "$pol" --dense 20 --seeds "$SEEDS" --conc --slots 1000 \
      --timeout 600 --out "$OUT/dense-conc-$pol.md"; echo "dense conc $pol exit $?"
  docker rm -f vde >/dev/null 2>&1
done
