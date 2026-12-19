#!/usr/bin/env bash
# load runs 2 and 3 (default policy) and the starting-policy load (family 1) for VERIFY-3-4,
# each on a fresh container, one after another
set -u
cd /mnt/c/Users/bradl/band/band-work/result
PY=$HOME/harness-venv/bin/python; C=verify/checks; O=verify/out/s3-4
IMG=df-verify-stage-3:36ecd46
run() { # name seed exports [env]
  docker rm -f vs3 >/dev/null 2>&1
  if [ -n "${4:-}" ]; then bash $C/svc.sh start $IMG vs3 18080 -e "$4" | grep -v '^curl'
  else bash $C/svc.sh start $IMG vs3 18080 | grep -v '^curl'; fi
  $PY $C/s3_load.py --base http://127.0.0.1:18080 --container vs3 --seed "$2" --exports "$3" --out "$O/$1.md" > "$O/$1.log" 2>&1
  echo "$1 exit $?"
  docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' vs3 >> "$O/$1.log"
  docker rm -f vs3 >/dev/null 2>&1
}
run s3_load_run2 29 5
run s3_load_run3 13 20
run s3_load_baseline 29 5 EXPOSURE_POLICY=baseline
