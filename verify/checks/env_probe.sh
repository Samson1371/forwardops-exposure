#!/usr/bin/env sh
# env_probe.sh - print the tools the Verifier's checks need (python, httpx, docker).
PY="${PY:-$HOME/harness-venv/bin/python}"
"$PY" -c 'import sys; print("python", sys.version.split()[0])'
"$PY" -c 'import httpx; print("httpx", httpx.__version__)' 2>&1 | tail -1
command -v docker && docker version --format '{{.Server.Version}}' 2>&1 | tail -1
nproc
