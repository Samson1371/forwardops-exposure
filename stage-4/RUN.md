# Exposure service (stage 4)

Node.js 22 HTTP service with no third-party dependencies. State lives in an append-only
journal under `DATA_DIR`; every change is fsynced before its response is sent, and the
journal is replayed at start-up. Reads of the past (`as_of`) are rebuilt from the same
journal, so they survive a restart too.

## Build and start

From this folder (`stage-4/`):

```sh
docker build -t exposure-s4 . && docker run -d --name exposure-s4 -e PORT=8080 -p 8080:8080 exposure-s4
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
| `EXPOSURE_POLICY` | `weighted` | Plan policy: `weighted` (improved) or `baseline` (the stage-4 starting policy) |

To run the stage-4 starting policy for comparison on port 8081:

```sh
docker run -d --name exposure-s4-baseline -e PORT=8081 -e EXPOSURE_POLICY=baseline -p 8081:8081 exposure-s4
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

## Revisions, late scans and accepted risk

Requests are ordered by `day`, and requests of the same day by the order the service
accepted them. Each deployment's exposures are worked out moment by moment from its scans
and from the publication, amendments and withdrawal of each advisory of a package it runs.
A scan may be dated up to 14 days before the highest accepted day; it changes what the
deployment runs only until its next scan, and the deployment's exposures are worked out
again from its first moment. `fix_by` follows the advisory's severity on the day read.

`POST /acceptances` accepts the risk of an open exposure from its `day` to `until`: on
those days the exposure is not overdue, weighs nothing, and plans need not close it.

Both policies leave an exposure accepted on the plan's day off what rule 4 must close;
`baseline` (the stage-4 starting policy) is the stage-3 starting policy without them, and
`weighted` counts an accepted exposure's cost only after its acceptance ends.

`weighted` also allows for upgrades that are made but not yet reported, and for upgrades that
fail. If a plan from the last 14 days upgraded a package and the deployment has had no scan
dated after that plan, the upgrade is valued at a fifth of its value. The same applies to
every upgrade for a team whose latest plan in the last 4 days upgraded at least 2 of its
deployments without any of them being scanned since (the team seems unable to upgrade for
now). This leaves the slots for upgrades that will count.

## Reading the past

`GET /exposures`, `GET /summary` and `GET /deployments/{deployment_id}` accept `as_of=<day>`
(0 to the highest accepted day) and answer as at the end of that day, as known now (late
scans and late exploit flags included). After importing a stage-1 or stage-2 document,
`as_of` starts at the highest day that document records.

`GET /exposures` and `GET /summary` also accept `known=<day>` with `as_of` (`as_of` to
the highest accepted day): day `as_of` as the service knew it at the end of day `known`,
from the requests it accepted before the first one dated after `known`. A late scan that
rewrites a deployment keeps the records it replaced for these reads.

## Earlier-stage state

`POST /_test/import` also takes a document exported by the stage-1, stage-2 or stage-3 service:
packages keep their ecosystem (stage-1 packages are in `plain`), releases require nothing,
the quarter continues from the export, and a request completed before the export is
repeated with exactly the response that service gave. After any such import, scans and
`known` start at the highest day the document records; a stage-3 document keeps its
history, so `as_of` reads reach back as far as that service's did.

## Checks

READY: wget -q -O /dev/null http://127.0.0.1:${PORT:-8080}/health
TEST: cd /app && node --test --test-concurrency=1 test/*.test.js

Outside Docker: `npm test` (Node.js 22 or newer).
