# Exposure service (stage 1)

Node.js 22 HTTP service with no third-party dependencies. State lives in an append-only
journal under `DATA_DIR`; every change is fsynced before its response is sent, and the
journal is replayed at start-up.

## Build and start

From this folder (`stage-1/`):

```sh
docker build -t exposure-s1 . && docker run -d --name exposure-s1 -e PORT=8080 -p 8080:8080 exposure-s1
```

The service answers `GET /health` with `200` once it is ready. State is kept in the
container's `/data`, so it survives `docker restart` and `docker kill` + `docker start`.

## Settings

All settings have defaults; none is required.

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8080` | HTTP port |
| `DATA_DIR` | `/data` | Directory holding the journal |
| `EXPOSURE_POLICY` | `weighted` | Plan policy: `weighted` (improved) or `baseline` (the §14 starting policy) |

To run the §14 starting policy for comparison on port 8081:

```sh
docker run -d --name exposure-s1-baseline -e PORT=8081 -e EXPOSURE_POLICY=baseline -p 8081:8081 exposure-s1
```

## Plan policy

`weighted` makes one candidate per (deployment, package) on a deployment whose windows
include the plan day. For every released version newer than the one running, it adds the
expected weight of the open exposures that version closes and subtracts the expected
weight of advisories the version would newly expose, each summed over the days until the
deployment's next window plus a 14-day look-ahead (so rare windows and exposures nearing
fix-by, where the weight grows x5, rank higher). Not-yet-exploited advisories count part of
the x10 exploitation multiplier, scaled by their published likelihood. It keeps the best
version that closes at least one exposure and takes candidates by value, highest first,
up to `slots`, so a plan is short only when no legal upgrade would close anything.

## Checks

READY: wget -q -O /dev/null http://127.0.0.1:${PORT:-8080}/health
TEST: cd /app && node --test test/*.test.js

Outside Docker: `npm test` (Node.js 22 or newer).
