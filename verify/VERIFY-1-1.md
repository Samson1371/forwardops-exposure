# VERIFY stage 1, attempt 1: PASS

Commit: `7959e4fb0b442d1bb5d9a88c5497f500919a64a6`, folder `stage-1/`. ACs from PLAN.md @ b45270e
(AC-1.1..AC-1.39, A1..A9, AC-1.38 export 1 s ruling). Everything below was run by the Verifier,
one heavy run at a time, on the WSL host (Ubuntu-24.04, docker 29.10.1). The Developer's output is not evidence.

## 1. The job's checks

Isolated mode, on a clean clone of the commit (`~/vclone`, checked out at 7959e4f):

```
python -m harness run --track exposure --repo ~/vclone --stage 1 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/v-s1-a1-iso
  stage 1: pass
  stage 2: fail          (overshoot probe: expected to fail; only the claimed line is read)
highest contiguous stage: 1
claimed stage: 1 on the shipped checks
report: /mnt/c/Users/bradl/band/band-work/checks/v-s1-a1-iso/report.json
```

Stage-1 suite: collected 8, passed 8, failed 0, errors 0, skipped 0, deselected 0 (`report.json`:
mode isolated, revision 7959e4f, claimed_stage 1, share 1.0). Full output: `verify/out/harness-1-1.txt`,
counts: `verify/out/harness-1-1.stage-1.counts.json`.

Repository check (`python -m harness check <repo> --track exposure`): 1 problem, `room.json is missing`.
The human adds that file after the run, so it is ignored as the job says. No other finding.

## 2. Own AC checks (`verify/checks/s1_ac.py`)

Image built from a clean clone of the commit (`svc.sh build`), started with
`--cpus 2 --memory 3g -e PORT=18080 -p 18080:18080` (container `vs1`). A second instance,
`-e EXPOSURE_POLICY=baseline` on 18081, was used for AC-1.39.

```
s1_ac.py --base http://127.0.0.1:18080 --container vs1 --baseline-base http://127.0.0.1:18081 \
         --seeds 4 --steps 300 --out verify/out/s1_ac-1-1.md
rows: PASS 771, FAIL 0, NOTE 2   (30 s; 7 transport errors, all from health polling while the container was SIGKILLed)
```

Every row (command, expected, got) is in `verify/out/s1_ac-1-1.md`. Per AC:

| AC | Result | Checks | What was exercised |
|---|---|---|---|
| AC-1.1 | PASS | 3 + model | releases, advisories, plans, tokens and changes left `packages`/`last_scan_day` alone; 8 random worlds matched the model |
| AC-1.2 | PASS | 10 + model | opened by scan and by publication, version change inside range, close, re-open as new, removed package, multi-range; 4×300 random ops plus 4×300 baseline ops == independent model |
| AC-1.3 | PASS | 10 + oracle | every plan checked by the oracle: windows as of day, runs package, released, strictly newer (numeric), ≤ slots, 1 per pair |
| AC-1.4 | PASS | 12 + oracle | slots 0 / 1 / 1000, unclosable advisory (every version inside): no unused slot that could close an exposure |
| AC-1.5 | PASS | 4 + model | fix_by unchanged after change, exploited, scan staying in range, SIGKILL, import |
| AC-1.6 | PASS | 15 | 30× same-key release/plan/scan → identical responses, one effect; 30× different keys → exactly one 201 (release, advisory, exploited, plan); 20× one token → one 200 + 19 token_taken; 20 concurrent rotations → exactly one token works; 110 mixed concurrent writes == model; 50 concurrent days → refusals are stale_time, summary day = max accepted |
| AC-1.9 | PASS | 1 + load | healthy ≤ 2 s after each SIGKILL restart |
| AC-1.11 | PASS | 28 | SIGKILL after state: exposures/summary/records/advisories equal; replays, refusal replay, stale_time, already_planned, already_released, rotated tokens all hold; kill immediately after a 201 (×3), a scan and a plan: all kept |
| AC-1.12 | PASS | 37 | day missing / -1 / 1.5 / "3" / true / null → 422 on every POST; equal day accepted; stale → stale_time on all 7 POSTs with nothing changed; 409/422/404/403 at higher days did not raise the day |
| AC-1.13 | PASS | 4 | day 8 (mod 1), 10 (mod 3), 17, 21 select exactly the deployments whose windows include d mod 7 |
| AC-1.14 | PASS | 59 | 28 malformed versions (leading zero, 10 digits, `v`, spaces, `\n`, `-rc1`, `+b`, `1_0.0.0`, Arabic-Indic digits, NUL, …) → 422 on releases, scans, ranges; 1.9.0 < 1.10.0; 9-digit components |
| AC-1.15 | PASS | 15 | missing/extra range keys, introduced == / > fixed (numeric), 0 and 11 ranges → 422; 10 ranges ok; introduced inclusive, fixed exclusive, open-ended range |
| AC-1.16 | PASS | 33 | bad package names / advisory ids (65 chars, upper case, `_`, space, `/`, `\n`, non-ASCII) → 422; 64-char ids ok; listing and package order is plain codepoint order (`-` < `1`, `10` < `9`, `B` < `Z` < `_` < `a`) |
| AC-1.17 | PASS | 1 | GET /health 200 with no token |
| AC-1.18 | PASS | 92 | on all 7 POSTs: malformed JSON, list/null/string/empty body, unknown field, each missing field, wrong types → 422; unknown fields in package entry and range → 422; unknown path ids → 404; error shape on every error response checked |
| AC-1.19 | PASS | 26 | 401 before 403 before path-404 before body-422 before reuse/replay before stale_time before state errors; A9 order on GET /exposures |
| AC-1.20 | PASS | 52 | 41 invalid reset bodies → 422 and nothing changed; after reset: day 0, everything gone, old tokens 401, token history cleared |
| AC-1.21 | PASS | 105 | 11 endpoints × (no header, unknown bearer, token without `Bearer`, `Basic`, empty bearer) → 401; every not-allowed caller → 403 even with body `{}` and no key |
| AC-1.22 | PASS | 8 | other team's deployment → 404 on GET and `?deployment_id=`; team listings contain only own deployments (also at volume) |
| AC-1.23 | PASS | 36 | team/feed/scanner tokens: 200 body exact, token not echoed, old 401, new acts; 9 invalid target shapes, empty/number/null token → 422; unknown team 404; 8 held/ever-held tokens → token_taken; keys survive rotation |
| AC-1.24..1.27 | PASS | 24 | exact bodies; already_released / already_exists / already_exploited; severity/likelihood bounds; advisory for unreleased package; GET advisory ops only |
| AC-1.28 | PASS | 12 | replace, empty list, 30 packages, duplicate package → 422, unknown_release (3 kinds), unknown deployment 404, refusals change nothing |
| AC-1.29 | PASS | 4 | record exact, packages in package order, last_scan_day null before first scan |
| AC-1.30 | PASS | 22 | crit only / windows only / both; 13 invalid bodies → 422; later plans and summary use new values; fix_by unchanged |
| AC-1.31 | PASS | 5 | record exact; fix_by at severities 100/90/89/70/69/40/39/0; overdue false at fix_by, true after |
| AC-1.32 | PASS | 32 | default 100 + has_more; limit 500/360/359; full walks with limit 1 and 7; 8 bad limits and 8 bad `after` → 422; `after` with ids that do not exist; filter + after + limit |
| AC-1.33 | PASS | 18 | 201 shape, slots 0..1000, 6 invalid slots → 422, already_planned, plans change nothing run |
| AC-1.34, 1.35 | PASS | 11 + model | ×10 exploited, ×5 overdue, criticality change from its day; summary == model throughout |
| AC-1.36 | PASS | 35 | missing / empty / 201-char key → 422 on all 7 POSTs; 1-char and 200-char keys accepted |
| AC-1.37 | PASS | 24 | replays of release, advisory, exploited, scan, change, tokens, plan return the first response with no second effect; refusal replays (unknown_release after the release exists, stale_time, already_released); JSON-equal body with other key order (A4); different body or path → reuse; keys per caller; after SIGKILL and after import |
| AC-1.38 | PASS | 31 | 10 tampered documents (edited int/str leaf, last int leaf, extra/removed top-level key, malformed, `{}`, `[]`, null, foreign) → 422 and nothing changed; import → 204, exporter's state, tokens, replays, stale, plans; re-import; survives SIGKILL |
| AC-1.39 | PASS | 4 | `EXPOSURE_POLICY=baseline` (RUN.md) plans equal my own §14 policy, as sets, on every plan of 4 random worlds; both policies pass the AC-1.3/1.4 oracle |

Notes (not failures): the `windows` order for input `[5,1]` comes back as `[5,1]`; the spec gives no
order. A day of 9007199254740993, far past the stated 180 days, is refused with 422 "day must be an integer".
Past a stated limit that is a note only.

## 3. AC-1.7 / AC-1.8: delivery and network

- The RUN.md command, run verbatim except for the container name and host port
  (`docker build -t vs1-runmd . && docker run -d --name vs1-runmd -e PORT=8080 -p 18090:8080 vs1-runmd`),
  built from the clean clone and was healthy within 1 s. `svc.sh` also confirmed `-e PORT=18080` serves on 18080.
- `docker run --network none -e PORT=8080` was healthy at once via `docker exec … wget /health`. The
  Developer's own `node --test` ran inside the network-less container: 23 pass, 0 fail.
- The harness's isolated mode passed (section 1).

## 4. Limits at the stated volume (`verify/checks/s1_load.py`)

```
s1_load.py --base http://127.0.0.1:18080 --container vs1 --out verify/out/s1_load-1-1.md   -> PASS 28, FAIL 0 (75 s)
```

Volume: 20 teams, 300 deployments × 30 packages, 100 packages, **3,000 releases, 600 advisories,
180 days** (0..179), 177 daily plans (slots 25..1000; several with 1000) that the teams carried out
the same day, up to 50 requests in flight. Peak 37,020 open exposures, 9,034 at the end. Container memory 112 MiB of 3 GiB.

| Endpoint | n | median ms | p95 ms | max ms | limit |
|---|---|---|---|---|---|
| POST /releases | 3000 | 232.5 | 362.0 | 425.1 | 1 s |
| POST /advisories | 600 | 238.5 | 347.6 | 392.8 | 1 s |
| POST /advisories/{id}/exploited | 44 | 5.3 | 6.3 | 38.9 | 1 s |
| POST /deployments/{id}/scans | 6728 | 78.7 | 289.4 | 489.6 | 1 s |
| POST /deployments/{id}/changes | 29 | 5.3 | 6.7 | 9.5 | 1 s |
| POST /plans | 178 | 8.0 | 19.8 | 57.0 | 1 s |
| GET /exposures (limit 100/500, bursts of 50 in flight) | 628 | 10.2 | 29.8 | 44.1 | 1 s |
| GET /summary | 179 | 15.2 | 32.6 | 41.0 | 1 s |
| GET /deployments/{id} | 1070 | 1.2 | 17.6 | 47.9 | 1 s |
| GET /advisories/{id} | 1970 | 1.1 | 13.1 | 38.7 | 1 s |
| GET /_test/export (10.5 MB) | 3 | 432.5 | 437.5 | 437.5 | 1 s (ruling) |
| POST /_test/import | 1 | 1415.4 | | 1415.4 | 10 s |
| POST /_test/reset (incl. over full state) | 3 | 16.3 | | 16.4 | 10 s |

Rows from the final run, `verify/out/s1_load-1-1.md`. An earlier run of the same script (2,972 releases /
588 advisories) also passed everything; the script was then fixed to reach the stated volume exactly. Also at volume: 177/177 plans legal and full (oracle),
state == model at 6 points, team views == own exposures, a full listing walk at limit 100 == model,
import restores the exporter's state, SIGKILL restart at full volume healthy in 1.5 s with state unchanged,
the last day still planned.

## 5. Objectives: OBJ-1.1 (job's `world_1` simulator, `verify/checks/obj_world.py`)

Starting policy: `EXPOSURE_POLICY=baseline` on 18081. Service default on 18080. Each quarter was played
with `World(make_quarter(seed), Http(url), 1).play()` and then `audit()`. Score = `held.quarter_score(own, start)`.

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

Mean 53.0 over 10 seeds, min 46.3. No WorldError and no audit difference on any quarter, for either policy.
Seeds 11–15 were not tuning seeds and score in the same band as 1–5. Raw output: `verify/out/obj-1-1.txt`.

## Verdict

The job's checks pass by the job's rule (isolated, `claimed stage: 1`, stage-1 suite 8/8), and every AC
AC-1.1..AC-1.39 passes my own checks, the stated limits included. There are no earlier ACs (first stage).
**VERIFY PASS.** All containers I started (`vs1`, `vs1b`, `vs1-runmd`, `vs1-nonet`) have been removed.
