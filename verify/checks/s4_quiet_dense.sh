#!/usr/bin/env bash
# s4_quiet_dense.sh - extra dense-family rounds (W=50 seeds 1-4, slots 1000, default policy), each stage-4 round
# followed by the same round on a control image, with a host process snapshot (Windows, via powershell.exe)
# before every round so overlap with other work is on record.
#
#   bash verify/checks/s4_quiet_dense.sh <image> <control-image> <outdir> [rounds=4]
set -u
IMG="$1"; IMG3="$2"; OUT="$3"; ROUNDS="${4:-4}"
PY="${PY:-$HOME/harness-venv/bin/python}"; C=verify/checks
cd "$(git rev-parse --show-toplevel)" || exit 2
mkdir -p "$OUT"
start() { docker rm -f "$2" >/dev/null 2>&1; bash $C/svc.sh start "$1" "$2" "${@:3}" | grep -v '^curl'; }
snap() {
  powershell.exe -NoProfile -Command "\$p=Get-CimInstance Win32_Process -Filter \"Name='node.exe' or Name='python.exe'\" | Where-Object { \$_.CreationDate -gt (Get-Date).AddHours(-6) } | ForEach-Object { \$_.ProcessId.ToString() + ' ' + \$_.CommandLine.Substring(0,[math]::Min(120,\$_.CommandLine.Length)) }; 'host load% ' + (Get-CimInstance Win32_Processor | Measure-Object -Property LoadPercentage -Average).Average; \$p" \
    2>/dev/null | tr -d '\r'
}
for i in $(seq 1 "$ROUNDS"); do
  for k in s4 control; do
    if [ "$k" = s4 ]; then im="$IMG"; else im="$IMG3"; fi
    echo "--- round $i $k $(date +%T)"; snap
    start "$im" vq 18094
    $PY $C/s3_chain.py --base http://127.0.0.1:18094 --label weighted --dense 50 --seeds 1,2,3,4 --slots 1000 \
        --timeout 120 --out "$OUT/dense50-$k-q$i.md" > "$OUT/dense50-$k-q$i.log" 2>&1
    echo "exit $?: $(grep -oE 'slots 1000: 201, [0-9]+ upgrades, [0-9]+ slots used, [0-9]+ ms' "$OUT/dense50-$k-q$i.log" \
        | grep -oE '[0-9]+ ms$' | tr '\n' ' ')"
    docker rm -f vq >/dev/null 2>&1
  done
done
echo "--- end $(date +%T)"; snap
