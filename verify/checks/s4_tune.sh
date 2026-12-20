#!/usr/bin/env bash
# s4_tune.sh - TUNE-CHECK for a stage-4 tuning commit against the stage-4 commit that passed, detachable.
#
#   setsid nohup bash verify/checks/s4_tune.sh <tuned-sha> <base-sha> <POLICY_ENV> <tests-dir> <harness-dir> \
#       <outdir> [obj-seeds=401,402,403] [rounds=4] > <outdir>.log 2>&1 < /dev/null & disown
#
# 1. The job's checks, isolated (harness run --stage 4 --mode isolated), and the repository check.
# 2. s4_ac.py, all groups (the plan groups accept/failup/late/model/start among them), on the tuned build;
#    starting policy :PORT0+1, stage-3/2/1-pass on :PORT0+2..4.
# 3. Dense family W=50 seeds 1-4, slots 1000, default policy, <rounds> quiet rounds: tuned build, each round
#    followed by the same round on <base-sha> (s4_quiet_dense.sh, host snapshot before every round).
# 4. s4_load.py on the tuned build, default policy, as in the attempt-2 rerun (rule-4 sample 30, model views).
# 5. OBJ-4.1 (s4_obj.sh, world_4, every profile) on <obj-seeds>: tuned build, then <base-sha> on the same seeds.
# STEPS (default 1,2,3,4,5) selects the steps to run.
# Writes <outdir>/tune.done when finished. Run inside WSL from the result repo.
# The isolated harness leaves this shell's working directory stale on /mnt/c; every step re-enters $REPO.
set -u
SHA="$1"; BASE="$2"; POLICY_ENV="$3"; TESTS="$4"; HDIR="$5"; OUT="$6"; SEEDS="${7:-401,402,403}"; ROUNDS="${8:-4}"
P0="${PORT0:-28080}"; STEPS=",${STEPS:-1,2,3,4,5},"
on() { case "$STEPS" in *",$1,"*) cd "$REPO" && return 0;; *) return 1;; esac; }
PY="${PY:-$HOME/harness-venv/bin/python}"
cd "$(git rev-parse --show-toplevel)" || exit 2
REPO=$(pwd)
C=verify/checks
mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
rm -f "$OUT/tune.done"
ts() { date +%T; }
cleanup() { for n in vs4 vs4s vs3 vs2 vs1; do docker rm -f "$n" >/dev/null 2>&1; done; }
trap cleanup EXIT
if git diff --quiet "$SHA" HEAD -- stage-1 stage-2 stage-3 stage-4; then
  echo "product folders at HEAD == $SHA"
else
  echo "WARNING: product folders at HEAD differ from $SHA"; git diff --stat "$SHA" HEAD -- stage-1 stage-2 stage-3 stage-4
fi
git diff --stat "$BASE" "$SHA" -- stage-4
IMG=$(bash $C/svc.sh build "$SHA" stage-4) || { echo "tuned build failed: $IMG"; exit 1; }
IMGB=$(bash $C/svc.sh build "$BASE" stage-4) || { echo "base build failed: $IMGB"; exit 1; }
IMG3=$(bash $C/svc.sh build stage-3-pass stage-3) || { echo "stage-3 build failed: $IMG3"; exit 1; }
IMG2=$(bash $C/svc.sh build stage-2-pass stage-2) || { echo "stage-2 build failed: $IMG2"; exit 1; }
IMG1=$(bash $C/svc.sh build stage-1-pass stage-1) || { echo "stage-1 build failed: $IMG1"; exit 1; }
echo "images $IMG $IMGB $IMG3 $IMG2 $IMG1  $(ts)"

# ---- 1 the job's checks (isolated) and the repository check
if on 1; then
(cd "$HDIR" && $PY -m harness run --track exposure --repo "$REPO" --stage 4 --mode isolated --out "$OUT/harness-iso") \
    > "$OUT/harness.txt" 2>&1
echo "1 harness isolated exit $?  $(ts)"
(cd "$HDIR" && $PY -m harness check "$REPO" --track exposure) > "$OUT/repocheck.txt" 2>&1
echo "1 repository check exit $?  $(ts)"
fi

# ---- 2 s4_ac, all groups, tuned build
if on 2; then
bash $C/svc.sh start "$IMG" vs4 $P0 | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG" vs4s $((P0+1)) -e "$POLICY_ENV" | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG3" vs3 $((P0+2)) | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG2" vs2 $((P0+3)) | grep -v '^curl' || exit 1
bash $C/svc.sh start "$IMG1" vs1 $((P0+4)) | grep -v '^curl' || exit 1
$PY $C/s4_selftest.py > "$OUT/selftest.log" 2>&1; echo "2 selftest exit $?"
$PY $C/s4_ac.py --base http://127.0.0.1:$P0 --container vs4 --start-base http://127.0.0.1:$((P0+1)) \
    --s3-base http://127.0.0.1:$((P0+2)) --s2-base http://127.0.0.1:$((P0+3)) --s1-base http://127.0.0.1:$((P0+4)) \
    --seeds 4 --steps 250 --out "$OUT/s4_ac.md" > "$OUT/s4_ac.log" 2>&1
echo "2 s4_ac exit $?  $(ts)"
cleanup
fi

# ---- 3 dense W=50 quiet rounds, tuned vs base interleaved
if on 3; then
bash $C/s4_quiet_dense.sh "$IMG" "$IMGB" "$OUT/quiet" "$ROUNDS" > "$OUT/quiet.log" 2>&1
echo "3 dense quiet rounds exit $?  $(ts)"
fi

# ---- 4 default-policy full-volume load, tuned build
if on 4; then
bash $C/svc.sh start "$IMG" vs4 $P0 | grep -v '^curl' || exit 1
$PY $C/s4_load.py --base http://127.0.0.1:$P0 --container vs4 --out "$OUT/s4_load.md" > "$OUT/s4_load.log" 2>&1
echo "4 s4_load exit $?  $(ts)"
docker stats --no-stream --format '{{.Name}} {{.MemUsage}}' vs4 >> "$OUT/s4_load.log"
cleanup
fi

# ---- 5 OBJ-4.1, tuned then base, same seeds
if on 5; then
bash $C/s4_obj.sh "$SHA" "$POLICY_ENV" "$TESTS" "$SEEDS" > "$OUT/obj-tuned.txt" 2>&1
echo "5 s4_obj tuned exit $?  $(ts)"
bash $C/s4_obj.sh "$BASE" "$POLICY_ENV" "$TESTS" "$SEEDS" > "$OUT/obj-base.txt" 2>&1
echo "5 s4_obj base exit $?  $(ts)"
fi
ts > "$OUT/tune.done"
