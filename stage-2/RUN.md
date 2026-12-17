# Exposure service (stage 2)

Node.js 22 HTTP service with no third-party dependencies. State lives in an append-only
journal under `DATA_DIR`; every change is fsynced before its response is sent, and the
journal is replayed at start-up.

## Build and start

From this folder (`stage-2/`):

```sh
docker build -t exposure-s2 . && docker run -d --name exposure-s2 -e PORT=8080 -p 8080:8080 exposure-s2
```

The service answers `GET /health` with `200` once it is ready. State is kept in the
container's `/data`, so it survives `docker restart` and `docker kill` + `docker start`.

The operations dashboard is at `http://127.0.0.1:8080/dashboard`: enter the ops token and
choose **Open**. It needs no token to load and loads nothing from any other host.

## Settings

All settings have defaults; none is required.

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8080` | HTTP port |
| `DATA_DIR` | `/data` | Directory holding the journal |
| `EXPOSURE_POLICY` | `weighted` | Plan policy: `weighted` (improved) or `baseline` (the stage-2 starting policy) |

To run the stage-2 starting policy for comparison on port 8081:

```sh
docker run -d --name exposure-s2-baseline -e PORT=8081 -e EXPOSURE_POLICY=baseline -p 8081:8081 exposure-s2
```

## Plan policy

`weighted` considers every deployment and package it may upgrade on the plan day (in its
windows, not frozen, with an open exposure that a newer, non-yanked release closes). For each,
it values every distinct candidate version as the expected weight of the open exposures it
closes minus the expected weight of advisories it would newly expose, summed over the days
until the deployment can next be planned plus a 14-day look-ahead (the x5 past fix-by
included; not-yet-exploited advisories count part of the x10 by their likelihood).

A slot is an upgrade of one package to one version: for `wren`, `heron` and `crane` it moves
every deployment that gains from that version, for `plain` one deployment. The policy fills
the slots with the most valuable such upgrades first, then lets other deployments join a
version already on the plan for free when that helps them. While slots remain, every other
deployment and package with a closable exposure is planned as well (rule 4), joining planned
versions first. Upgrades name each version as it was released.

## Stage-1 state

`POST /_test/import` also takes a document exported by the stage-1 service: every package in
it is in `plain`, the quarter continues from the export, and a request completed before the
export is repeated with exactly its stage-1 response.

## Checks

READY: wget -q -O /dev/null http://127.0.0.1:${PORT:-8080}/health
TEST: cd /app && node --test test/*.test.js

Outside Docker: `npm test` (Node.js 22 or newer).
