#!/usr/bin/env bash
# s3_chains.sh - requirement-chain shapes over HTTP in the container, both policies, one container at a time.
#   bash verify/checks/s3_chains.sh <image> <POLICY_ENV> <outdir> [fleet specs D:V:A[:mode];...] [conc specs]
set -u
IMG="$1"; POLICY_ENV="$2"; OUT="$3"
FLEET="${4:-1:99:1;1:99:30;1:40:30;1:40:1;10:10:30;30:10:30;300:10:30;300:2:30;300:99:30;300:99:30:closes;300:99:30:lock;300:99:30:lastonly;300:99:30:firstonly;1:99:30:lock;1:99:1:lastonly}"
CONC="${5:-1:99:1;300:99:30}"   # 1 plan + 49 reads in flight on these states
PY="${PY:-$HOME/harness-venv/bin/python}"; C=verify/checks
cd "$(git rev-parse --show-toplevel)" || exit 2
mkdir -p "$OUT"
for pol in weighted baseline; do
  docker rm -f vch >/dev/null 2>&1
  if [ "$pol" = baseline ]; then bash $C/svc.sh start "$IMG" vch 18090 -e "$POLICY_ENV" | grep -v '^curl'
  else bash $C/svc.sh start "$IMG" vch 18090 | grep -v '^curl'; fi
  $PY $C/s3_chain.py --base http://127.0.0.1:18090 --label "$pol" --out "$OUT/chain-$pol.md"; echo "chain $pol exit $?"
  $PY $C/s3_chain.py --base http://127.0.0.1:18090 --label "$pol" --fleet "$FLEET" --out "$OUT/fleet-$pol.md"
  echo "fleet $pol exit $?"
  $PY $C/s3_chain.py --base http://127.0.0.1:18090 --label "$pol" --fleet "$CONC" --conc --out "$OUT/conc-$pol.md"
  echo "conc $pol exit $?"
  docker rm -f vch >/dev/null 2>&1
done
