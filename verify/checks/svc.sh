#!/usr/bin/env bash
# svc.sh - build and run one stage folder of a commit as a container, the way the job runs it.
#
#   bash verify/checks/svc.sh build <commit> <stage-dir>          -> prints the image tag
#   bash verify/checks/svc.sh start <image> <name> <port> [docker-run args...]
#        runs: docker run -d --name <name> --cpus 2 --memory 3g -e PORT=<port> -p <port>:<port> <args> <image>
#        then waits for GET /health (prints seconds to first 200, fails after 60 s)
#   bash verify/checks/svc.sh kill <name>       SIGKILL (no shutdown), then docker start, wait for health
#   bash verify/checks/svc.sh stop <name>       docker rm -f
#
# Run from inside the result repository (WSL or Git Bash). Generic: no job-specific content.
set -uo pipefail
export MSYS_NO_PATHCONV=1
cmd="${1:-}"; shift || true

wait_health() {  # <port>
  local port="$1" t0 now
  t0=$(date +%s.%N)
  for _ in $(seq 1 600); do
    if curl -fsS -m 2 -o /dev/null "http://127.0.0.1:${port}/health"; then
      now=$(date +%s.%N); echo "healthy after $(echo "$now - $t0" | bc) s"; return 0
    fi
    now=$(date +%s.%N)
    if (( $(echo "$now - $t0 > 60" | bc) )); then echo "NOT healthy after 60 s"; return 14; fi
    sleep 0.2
  done
  return 14
}

case "$cmd" in
  build)
    commit="$1"; stage="$2"
    root="$(git rev-parse --show-toplevel)" || exit 2
    work="$(mktemp -d)"
    git clone -q "$root" "$work/src" && git -C "$work/src" checkout -q "$commit" || { echo "clone/checkout failed"; exit 10; }
    short="$(git -C "$work/src" rev-parse --short HEAD)"
    [[ -f "$work/src/$stage/Dockerfile" ]] || { echo "no $stage/Dockerfile at $short"; exit 12; }
    [[ -f "$work/src/$stage/RUN.md" ]] || { echo "no $stage/RUN.md at $short"; exit 11; }
    img="df-verify-${stage//\//-}:$short"
    docker build -q -t "$img" "$work/src/$stage" >/dev/null || { echo "docker build failed"; exit 12; }
    rm -rf "$work"
    echo "$img"
    ;;
  start)
    img="$1"; name="$2"; port="$3"; shift 3
    docker rm -f "$name" >/dev/null 2>&1
    docker run -d --name "$name" --cpus 2 --memory 3g -e PORT="$port" -p "$port:$port" "$@" "$img" >/dev/null \
      || { echo "docker run failed"; exit 13; }
    wait_health "$port" || { docker logs --tail 40 "$name"; exit 14; }
    ;;
  kill)
    name="$1"
    port="$(docker inspect -f '{{range $p, $c := .HostConfig.PortBindings}}{{(index $c 0).HostPort}}{{end}}' "$name")"
    docker kill "$name" >/dev/null && docker start "$name" >/dev/null || exit 13
    wait_health "$port"
    ;;
  stop)
    docker rm -f "$1" >/dev/null 2>&1; echo "removed $1"
    ;;
  *)
    sed -n '2,13p' "$0"; exit 2
    ;;
esac
