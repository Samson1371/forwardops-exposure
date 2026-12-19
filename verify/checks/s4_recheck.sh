#!/usr/bin/env bash
# s4_recheck.sh - a stage-4 recheck from a clean build, one heavy run after another, detachable.
#
#   setsid nohup bash verify/checks/s4_recheck.sh <commit> <POLICY_ENV> <tests-dir> <harness-dir> <outdir> \
#       [rounds=4] [obj-seeds=301,302,303] > <outdir>.log 2>&1 < /dev/null & disown
#
# Part A, the measurements that failed last time (AC-4.22), first:
#   A1 dense family W=50 seeds 1-4, slots 1000, default policy, <rounds> rounds; each stage-4 round is followed by
#      the same round on the stage-3-pass image (control), :18092 / :18093
#   A2 full-volume load per policy with 10 imports of the volume export (rule-4 sample and model views off; rule 3
#      on every plan; every response timed), then import_inside.js x3 inside the container: default policy seed 23
#      (:28080), starting policy seed 17 (:28081)
# Part B, the full rerun:
#   B1 the job's checks, isolated mode (harness run --stage 4 --mode isolated), and the repository check
#   B2 s4_run.sh with PORT0=28080 (selftest, s1/s2/s3 compat, s2_dash, s4_ac, default-policy load, starting-policy
#      load with START_LOAD_ARGS: rule 3 on every plan, rule 4 + AC-4.21 oracle on a sample, oracle capped at
#      ORACLE_BUDGET s (default 1200), model views off)
#   B3 s3_shapes.sh (AC-3.16b families, both policies), :18092
#   B4 s4_obj.sh (OBJ-4.1, world_4 every profile, <obj-seeds>), :8080 / :8081
# Writes <outdir>/recheck.done when finished. Run inside WSL from the result repo.
set -u
SHA="$1"; POLICY_ENV="$2"; TESTS="$3"; HDIR="$4"; OUT="$5"; ROUNDS="${6:-4}"; SEEDS="${7:-301,302,303}"
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
REPO=$(pwd)
C=verify/checks
mkdir -p "$OUT/margin"; OUT=$(cd "$OUT" && pwd)
rm -f "$OUT/recheck.done"
ts() { date +%T; }
start() { docker rm -f "$2" >/dev/null 2>&1; bash $C/svc.sh start "$1" "$2" "${@:3}" | grep -v '^curl'; }
if git diff --quiet "$SHA" HEAD -- stage-1 stage-2 stage-3 stage-4; then
  echo "product folders at HEAD == $SHA"
else
  echo "WARNING: product folders at HEAD differ from $SHA"; git diff --stat "$SHA" HEAD -- stage-1 stage-2 stage-3 stage-4
fi
IMG=$(bash $C/svc.sh build "$SHA" stage-4) || { echo "stage-4 build failed: $IMG"; exit 1; }
IMG3=$(bash $C/svc.sh build stage-3-pass stage-3) || { echo "stage-3 build failed: $IMG3"; exit 1; }
echo "images $IMG $IMG3  $(ts)"

# ---- A1 dense W=50 slots 1000, interleaved with the stage-3-pass control
for i in $(seq 1 "$ROUNDS"); do
  start "$IMG" vsh 18092
  $PY $C/s3_chain.py --base http://127.0.0.1:18092 --label weighted --dense 50 --seeds 1,2,3,4 --slots 1000 \
      --timeout 120 --out "$OUT/margin/dense50-s4-r$i.md" > "$OUT/margin/dense50-s4-r$i.log" 2>&1
  echo "A1 stage-4 dense50 round $i exit $?  $(ts)"
  docker rm -f vsh >/dev/null 2>&1
  start "$IMG3" vsh3 18093
  $PY $C/s3_chain.py --base http://127.0.0.1:18093 --label weighted --dense 50 --seeds 1,2,3,4 --slots 1000 \
      --timeout 120 --out "$OUT/margin/dense50-s3pass-r$i.md" > "$OUT/margin/dense50-s3pass-r$i.log" 2>&1
  echo "A1 stage-3-pass dense50 round $i exit $?  $(ts)"
  docker rm -f vsh3 >/dev/null 2>&1
done

# ---- A2 10 full-volume imports per policy (+3 timed inside the container)
for pol in default start; do
  if [ "$pol" = default ]; then N=vm4; P=28080; SEED=23; ENVARGS=(); else N=vm4s; P=28081; SEED=17; ENVARGS=(-e "$POLICY_ENV"); fi
  start "$IMG" "$N" "$P" "${ENVARGS[@]}"
  docker inspect -f '{{.Config.Env}}' "$N"
  $PY $C/s4_load.py --base "http://127.0.0.1:$P" --container "$N" --rule4-sample 0 --no-model --import-repeats 10 \
      --keep-state --seed "$SEED" --out "$OUT/margin/load-$pol-imports.md" > "$OUT/margin/load-$pol-imports.log" 2>&1
  echo "A2 load $pol imports exit $?  $(ts)"
  docker exec -i "$N" node - "$P" 3 < $C/import_inside.js > "$OUT/margin/import-inside-$pol.txt" 2>&1
  echo "A2 import_inside $pol exit $?  $(ts)"
  docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' "$N" >> "$OUT/margin/load-$pol-imports.log"
  docker rm -f "$N" >/dev/null 2>&1
done

# ---- B1 the job's checks (isolated) and the repository check
(cd "$HDIR" && $PY -m harness run --track exposure --repo "$REPO" --stage 4 --mode isolated --out "$OUT/harness-iso") \
    > "$OUT/harness.txt" 2>&1
echo "B1 harness isolated exit $?  $(ts)"
(cd "$HDIR" && $PY -m harness check "$REPO" --track exposure) > "$OUT/repocheck.txt" 2>&1
echo "B1 repository check exit $?  $(ts)"

# ---- B2 s4_run.sh (own ACs, both full-volume loads)
PORT0=28080 START_LOAD_ARGS="--rule4-sample 30 --start-compare --oracle-budget ${ORACLE_BUDGET:-1200} --no-model" \
    bash $C/s4_run.sh "$SHA" "$POLICY_ENV" "$OUT/run" > "$OUT/run.txt" 2>&1
echo "B2 s4_run exit $?  $(ts)"

# ---- B3 families, B4 objective
bash $C/s3_shapes.sh "$IMG" "$POLICY_ENV" "$OUT/shapes" > "$OUT/shapes.log" 2>&1
echo "B3 s3_shapes exit $?  $(ts)"
bash $C/s4_obj.sh "$SHA" "$POLICY_ENV" "$TESTS" "$SEEDS" > "$OUT/obj.txt" 2>&1
echo "B4 s4_obj exit $?  $(ts)"
ts > "$OUT/recheck.done"
