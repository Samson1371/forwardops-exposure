#!/usr/bin/env bash
# load runs 2 and 3 for VERIFY-3-2, each on a fresh container, one after another
set -u
cd /mnt/c/Users/bradl/band/band-work/result
PY=$HOME/harness-venv/bin/python; C=verify/checks; O=verify/out/s3-2
run() { # name seed exports
  docker rm -f vs3 >/dev/null 2>&1
  bash $C/svc.sh start df-verify-stage-3:fce812f vs3 18080 | grep -v '^curl'
  $PY $C/s3_load.py --base http://127.0.0.1:18080 --container vs3 --seed "$2" --exports "$3" --out "$O/$1.md" > "$O/$1.log" 2>&1
  echo "$1 exit $?"
  docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' vs3 >> "$O/$1.log"
  docker rm -f vs3 >/dev/null 2>&1
}
run s3_load_run2 13 20
run s3_load_run3 29 5
