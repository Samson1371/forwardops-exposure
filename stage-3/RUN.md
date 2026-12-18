# Exposure service (stage 3)

Node.js 22 HTTP service with no third-party dependencies. State lives in an append-only
journal under `DATA_DIR`; every change is fsynced before its response is sent, and the
journal is replayed at start-up. Reads of the past (`as_of`) are rebuilt from the same
journal, so they survive a restart too.

## Build and start

From this folder (`stage-3/`):

```sh
docker build -t exposure-s3 . && docker run -d --name exposure-s3 -e PORT=8080 -p 8080:8080 exposure-s3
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
| `EXPOSURE_POLICY` | `weighted` | Plan policy: `weighted` (improved) or `baseline` (the stage-3 starting policy) |

To run the stage-3 starting policy for comparison on port 8081:

```sh
docker run -d --name exposure-s3-baseline -e PORT=8081 -e EXPOSURE_POLICY=baseline -p 8081:8081 exposure-s3
```

## Requirements and plans

A release may list `requires`; the release record always shows it (`[]` when none). Every
exposure shows `via`, the top-level packages that bring its package in. Both policies keep
every requirement on or of an upgraded package holding once a deployment's upgrades of the
day are carried out together, and a plan leaves slots unused only when no set of upgrades
of one deployment could join it and close an open exposure. That last check is an exact
search: a broken requirement is mended by moving the required package into its range or the
requiring package to a newer release, each package at most once.

`baseline` walks the open exposures by weight and adds the oldest closing version that the
requirements allow, walking again while a walk adds something; when one adds nothing it adds
the smallest set of upgrades that closes the first exposure it can, and walks again.

`weighted` values every deployment's possible upgrades over the days until it can next be
planned plus a 14-day look-ahead (closed exposures less newly exposed advisories, the x5
past fix-by included, not-yet-exploited advisories weighted by likelihood). Candidates are
single upgrades that the requirements allow on their own and, where those cannot close an
exposure, the smallest set of upgrades of the deployment that can; a set shared by
deployments running the same versions shares its slots. It takes the candidates worth the
most per slot, lets deployments join versions already planned for free, and finally runs the
exact search while slots remain.

## Reading the past

`GET /exposures`, `GET /summary` and `GET /deployments/{deployment_id}` accept `as_of=<day>`
(0 to the highest accepted day) and answer as at the end of that day. After importing a
stage-1 or stage-2 document, `as_of` starts at the highest day that document records.

## Earlier-stage state

`POST /_test/import` also takes a document exported by the stage-1 or stage-2 service:
packages keep their ecosystem (stage-1 packages are in `plain`), releases require nothing,
the quarter continues from the export, and a request completed before the export is
repeated with exactly the response that service gave.

## Checks

READY: wget -q -O /dev/null http://127.0.0.1:${PORT:-8080}/health
TEST: cd /app && node --test --test-concurrency=1 test/*.test.js

Outside Docker: `npm test` (Node.js 22 or newer).
