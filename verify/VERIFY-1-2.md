# VERIFY stage 1, attempt 2: PASS

Commit: `c53f4fc9a463995a4dea453ef011a4bb84432036`, folder `stage-1/`. ACs from PLAN.md @ b45270e
(AC-1.1..AC-1.39, A1..A9, AC-1.38 export 1 s ruling). Change since attempt 1 (7959e4f, VERIFY PASS):
`git diff --stat 7959e4f c53f4fc -- stage-1/` lists only `src/app.js` (+4 −3), `src/server.js` (+52 −20) and
`test/targets.test.js` (+60). No other stage-1 file changed. I re-ran every check in full anyway, one
heavy run at a time.

## 1. The job's checks

Isolated mode, on a clean clone of the commit (`~/vclone` at c53f4fc):

```
python -m harness run --track exposure --repo ~/vclone --stage 1 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/v-s1-a2-iso
  stage 1: pass
  stage 2: fail          (overshoot probe: expected to fail; only the claimed line is read)
highest contiguous stage: 1
claimed stage: 1 on the shipped checks
```

Stage-1 suite: collected 8, passed 8, failed 0, errors 0, skipped 0, deselected 0
(`verify/out/harness-1-2.stage-1.counts.json`, full output `verify/out/harness-1-2.txt`).

Repository check (`python -m harness check <repo> --track exposure`): 1 problem, `room.json is missing`.
The human adds that file after the run, so it is ignored. No other finding.

## 2. R1 / N1 / N2: the changed code

New group `targets` in `verify/checks/s1_ac.py` (raw-socket requests). It is **validated against the old image**:
on 7959e4f the first target, `GET //[`, reset the connection and every later `/health` failed
(`ConnectionResetError`), which reproduces R1. On c53f4fc:

| Check | Result |
|---|---|
| 18 request targets (`//[`, `//a:b@`, `//:99999`, `//[::1`, `*`, absolute-form `http://x/health`, `/%`, `/%zz`, `/deployments/%FF`, a truncated `%E0%A4%A`, `/health?%`, `/exposures?limit=%zz`, `/?`, `//`, a 4,000-char path, `../` paths, `\health`) | each got a 4xx answer (no 5xx, no dropped connection), and `/health` was 200 after each one |
| Bodies: 200k nested `[`, 100k nested objects, invalid UTF-8, NUL bytes, sent to `/releases`, `/_test/reset` and `/_test/import` | 422 validation_failed every time; `/health` 200 after each |
| Headers: two `Authorization` headers, `Content-Length: abc`, a non-ASCII Idempotency-Key | no 5xx; `/health` 200 after each |
| N1: `//health`, `//deployments/d1`, `//summary`, `//d1/deployments/d1` | never routed to another resource: each gets either 404 or the same answer as the single-slash path (`//d1/deployments/d1` → 404, so `//x` is not read as an authority) |
| N2: same key and body sent to `/releases` and then `/releases/` | replayed (the first 201 returned), not idempotency_key_reuse |
| state == model after all of the above | equal |

Notes, not failures: `//health`, `//deployments/d1` and `//summary` are answered the same as `/health`,
`/deployments/d1` and `/summary` (empty segments are collapsed). The spec does not define path normalization.
In the first pass of this run my check required 404 for these three paths. That was my own assumption with
no spec text behind it, so I corrected the check to the form above and re-ran the whole suite. The figures
below are from that re-run.

## 3. Own AC checks (`verify/checks/s1_ac.py`, all groups)

Image built from a clean clone of the commit, started with `--cpus 2 --memory 3g -e PORT=18080 -p 18080:18080`
(container `vs1`), with a second instance using `EXPOSURE_POLICY=baseline` for AC-1.39.

```
s1_ac.py --base http://127.0.0.1:18080 --container vs1 --baseline-base http://127.0.0.1:18081 \
         --seeds 4 --steps 300 --out verify/out/s1_ac-1-2.md
rows: PASS 834, FAIL 0, NOTE 5   (31 s; 7 transport errors, all from health polling while the container was SIGKILLed)
```

| AC | Result | Checks | AC | Result | Checks |
|---|---|---|---|---|---|
| AC-1.1 | PASS | 3 + model | AC-1.21 | PASS | 105 |
| AC-1.2 | PASS | 10 + 8 random worlds == model | AC-1.22 | PASS | 8 |
| AC-1.3 | PASS | 10 + oracle on every plan | AC-1.23 | PASS | 36 |
| AC-1.4 | PASS | 12 + oracle on every plan | AC-1.24 | PASS | 4 |
| AC-1.5 | PASS | 4 + model | AC-1.25 | PASS | 13 |
| AC-1.6 | PASS | 15 (same-key and different-key races, 110 mixed concurrent writes, 50 concurrent days) | AC-1.26 | PASS | 4 |
| AC-1.9 | PASS | 1 + load | AC-1.27 | PASS | 3 |
| AC-1.11 | PASS | 28 (SIGKILL after state; kill right after 201 ×3, a scan, a plan) | AC-1.28 | PASS | 12 |
| AC-1.12 | PASS | 37 | AC-1.29 | PASS | 4 |
| AC-1.13 | PASS | 4 | AC-1.30 | PASS | 22 |
| AC-1.14 | PASS | 59 | AC-1.31 | PASS | 5 |
| AC-1.15 | PASS | 15 | AC-1.32 | PASS | 32 |
| AC-1.16 | PASS | 33 | AC-1.33 | PASS | 18 |
| AC-1.17 | PASS | 26 (incl. /health after every odd target, body and header) | AC-1.34 | PASS | 6 |
| AC-1.18 | PASS | 125 | AC-1.35 | PASS | 5 |
| AC-1.19 | PASS | 26 (incl. A9) | AC-1.36 | PASS | 35 |
| AC-1.20 | PASS | 56 | AC-1.37 | PASS | 24 |
|  |  |  | AC-1.38 | PASS | 35 |
|  |  |  | AC-1.39 | PASS | 4 (baseline plans == my §14 policy on every plan of 4 random worlds) |

What each group exercises is described in `verify/VERIFY-1-1.md` section 2. Every row (command, expected,
got) is in `verify/out/s1_ac-1-2.md`. Other notes: `windows` `[5,1]` comes back as `[5,1]` (spec gives no order).

## 4. AC-1.7 / AC-1.8: delivery and network

- The RUN.md command (`docker build -t exposure-s1 . && docker run -d --name exposure-s1 -e PORT=8080 -p 8080:8080 exposure-s1`),
  run verbatim except for the container name and host port (18090), built from the clean clone and was healthy within 1 s.
- `docker run --network none -e PORT=8080` was healthy at once. The Developer's `node --test` inside it:
  26 tests, 26 pass, 0 fail.
- The harness's isolated mode passed (section 1).
- A day of 2^53+1, far past the stated 180 days, gets 422 (note only).

## 5. Limits at the stated volume (`verify/checks/s1_load.py`)

20 teams, 300 deployments × 30 packages, 100 packages, 3,000 releases, 600 advisories, 180 days,
177 daily plans (slots 25..1000) carried out the same day, up to 50 in flight. Peak 37,020 open exposures.
Container 110 MiB of 3 GiB. Result: 28/28 PASS (`verify/out/s1_load-1-2.md`).

| Endpoint | n | median ms | p95 ms | max ms | limit |
|---|---|---|---|---|---|
| POST /releases | 3000 | 236.4 | 347.7 | 384.5 | 1 s |
| POST /advisories | 600 | 277.9 | 406.7 | 451.3 | 1 s |
| POST /advisories/{id}/exploited | 44 | 5.4 | 9.0 | 11.6 | 1 s |
| POST /deployments/{id}/scans | 6728 | 79.1 | 282.2 | 522.7 | 1 s |
| POST /deployments/{id}/changes | 29 | 5.5 | 9.5 | 10.8 | 1 s |
| POST /plans | 178 | 8.3 | 17.3 | 53.1 | 1 s |
| GET /exposures | 628 | 9.0 | 29.4 | 44.0 | 1 s |
| GET /summary | 179 | 14.9 | 28.6 | 40.5 | 1 s |
| GET /deployments/{id} | 1070 | 1.2 | 17.6 | 87.4 | 1 s |
| GET /advisories/{id} | 1970 | 1.2 | 13.3 | 42.0 | 1 s |
| GET /_test/export (10.5 MB) | 3 | 441.5 | 453.8 | 453.8 | 1 s |
| POST /_test/import | 1 | 1606.2 | | 1606.2 | 10 s |
| POST /_test/reset | 3 | 17.3 | | 21.8 | 10 s |

Also at volume: 177/177 plans legal and full (oracle), state == model at 6 points, team views == own,
a full listing walk == model, import == exporter, and a SIGKILL restart at full volume healthy in 1.5 s with
state unchanged and the last day still planned.

## 6. Objectives: OBJ-1.1 (job's `world_1` with `audit`, `verify/checks/obj_world.py`)

Same numbers as attempt 1; the plan policy files did not change.

| seed | start loss | own loss | score |
|---|---|---|---|
| 1 | 71929400 | 37160486 | 48.3 |
| 2 | 71666129 | 33569006 | 53.2 |
| 3 | 79355806 | 34013139 | 57.1 |
| 4 | 65829032 | 33994557 | 48.4 |
| 5 | 69922675 | 27857727 | 60.2 |
| 11 | 73894441 | 39650285 | 46.3 |
| 12 | 82935108 | 33798775 | 59.2 |
| 13 | 64628261 | 33202588 | 48.6 |
| 14 | 71867282 | 32175771 | 55.2 |
| 15 | 75525152 | 34909066 | 53.8 |

Mean 53.0 over 10 seeds, min 46.3. No WorldError and no audit difference (`verify/out/obj-1-2.txt`).

## Verdict

The job's checks pass by the job's rule (isolated, `claimed stage: 1`, stage-1 suite 8/8), every AC
AC-1.1..AC-1.39 passes, the stated limits included, and the R1 crash no longer reproduces.
**VERIFY PASS.** All containers I started have been removed.
