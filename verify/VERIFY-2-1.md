# VERIFY stage 2, attempt 1: FAIL

Commit: `b4916bae4ab8377851b6b06e39c97f64cea43543`, folder `stage-2/`. ACs from PLAN.md @ ab1b7f8
(AC-2.1..AC-2.38, A10..A17), including the AC-2.9 ruling (a numeric wren identifier is newer than an
alphanumeric one) and the A17 ruling (`ecosystem` 422 comes before `deployment_id` 404).
`git diff --stat b4916ba 63cb79c -- stage-2/ stage-1/` is empty, and `git status` shows no local change
under either folder, so the working tree at HEAD 63cb79c has exactly the commit's `stage-2/`.

**Verdict: FAIL on one AC, AC-2.29.** On a freshly loaded dashboard, Open with an empty token shows no
error. Everything else passed: the job's checks, every other stage-2 AC, every earlier AC, the stated
limits and the repository check.

## 1. The job's checks

The isolated mode decides the verdict.

```
python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 2 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/ver-s2-01-iso
  stage 1: pass
  stage 2: pass
  stage 3: fail          (overshoot probe: expected to fail; only the claimed line is read)
highest contiguous stage: 2
claimed stage: 2 on the shipped checks
```

From report.json (mode isolated, revision 63cb79c, upgrade source `stage-1/`):

- stage 1: collected 8, passed 8.
- stage 2: collected 12, passed 12.
- Both stages: failed 0, errors 0, skipped 0, deselected 0.
- share 1.0.

Full output: `verify/out/harness-2-1.txt`.

Repository check (`python -m harness check <repo> --track exposure`): 1 problem, "stage-2/ has no
room-2.json". The human adds room files after the run, so this finding is ignored
(`verify/out/repocheck-2-1.txt`). No other finding.

## 2. Own checks: what was run

`bash verify/checks/s2_run.sh b4916ba EXPOSURE_POLICY=baseline <out> 300` (`verify/out/s2_run-2-1.txt`).
It uses a clean `svc.sh build` of `stage-2/` at the commit (image `df-verify-stage-2:b4916ba`) and of
`stage-1/` at tag stage-1-pass (`df-verify-stage-1:c53f4fc`). Each container runs with `--cpus 2 --memory 3g`.
The starting-policy instance runs with `EXPOSURE_POLICY=baseline`, as `stage-2/RUN.md` says.

| Script | Rows | Result |
|---|---|---|
| `s2_selftest.py` (my oracle against the spec tables) | 0 failures | oracle sound |
| `s1_ac.py --stage2-compat` (every stage-1 AC against stage 2) | 830 PASS, 0 FAIL, 6 NOTE | `verify/out/s1_ac_compat-2-1.md` |
| `s2_ac.py` (4 seeds x 300 steps, fuzz 150 per ecosystem) | 605 PASS, 0 FAIL, 3 NOTE | `verify/out/s2_ac-2-1.md` |
| `s2_dash.py` (headless Chromium) | 32 PASS, **1 FAIL** | `verify/out/s2_dash-2-1.md` |
| `s2_load.py` (180 days, full volume) | 30 PASS, 0 FAIL | `verify/out/s2_load-2-1.md` |

## 3. Per AC

| AC | Result | Evidence (command → expected → got) |
|---|---|---|
| AC-2.1 | PASS | `s2_ac eco`: release, advisory, scan entry and yank each sent with `ecosystem` set to "Plain", "WREN", "", "pip", " heron", "crane ", null, 1, true, a list and an object: each → 422. Each of the four ecosystems → 201 naming it. A missing field → `plain`. |
| AC-2.2 | PASS | libz released in wren, crane and plain separately (201 each). One scan lists libz in three ecosystems → 200. The same (ecosystem, name) twice, including implicit plus explicit plain → 422. A wren advisory opens only the wren exposure. A crane-only package scanned as heron or plain → 409 unknown_release. |
| AC-2.3 | PASS | Exact records: release, advisory (POST and GET, including plain), deployment `packages`, exposure, plan upgrade and yank all carry `ecosystem`. |
| AC-2.4 | PASS | A scan given 9 entries out of order comes back as crane < heron < plain < wren, then by name as strings (`a` < `a-b` < `a0` < `a1`). |
| AC-2.5 | PASS | For each ecosystem, a paged walk (limit 7) equals the model. So do team t2 (limit 3), `deployment_id` + ecosystem, and `after` + `limit` + `has_more`. `""`, "Plain", "pip", "plain ", "PLAIN", "x" → 422. A17: an invalid ecosystem with an unknown or another team's deployment → 422; a valid ecosystem with either → 404. |
| AC-2.6, AC-2.8, AC-2.10, AC-2.12 | PASS | 172 rows. Every valid table entry (45, at or just under every stated limit) → 201 with the text kept. Every invalid entry (78, plus null, 1, 1.0, a list and true) → 422 at all five surfaces (release, yank, scan, introduced, fixed). 64-character wren, heron and crane versions are accepted; 65 characters → 422 at every surface. Each range bound is checked in its advisory's ecosystem. |
| AC-2.7, AC-2.9, AC-2.11, AC-2.13 | PASS | All spec-table pairs (plain 6, wren 25, heron 24, crane 32) are checked as `[a,b)` accepted only when a is older, in both directions. 150 random pairs per ecosystem, 25% of them respellings, match the oracle. The wren rows include 1.0.0-alpha.1 > 1.0.0-alpha.beta and 1.0.0-1 > 1.0.0-a (the ruling). |
| AC-2.14 | PASS | `already_released` exactly when two texts are the same version (every table pair). Scans of respelled versions → 200. A yank by another spelling → 200 naming the release text. |
| AC-2.15 | PASS | Same version as both bounds → 422. Range membership in each ecosystem (8 versions x 12 advisories, respelled bounds) equals the model. |
| AC-2.16 | PASS | The deployment and the exposure keep the scan's text. A respelling-only scan updates the text and keeps `opened_day` and `fix_by`. Ranges come back as published. |
| AC-2.17 | PASS | Slot worlds with slots 0, 1, 2, 3, 4, 5, 9, 12 and 1000: slots used ≤ slots, and plain takes one slot per upgrade. Upgrade texts always equal the release text (no A11 note). |
| AC-2.18, AC-2.19, AC-2.20 | PASS | Every plan, from targeted worlds, 4 random 4-ecosystem worlds (about 190 plans) and 177 plans at full volume, was checked by the oracle: rule 3 (windows, frozen, yanked, released by same version, newer, one per deployment and package, slots) and rule 4 (full). 0 violations. Record shape is exact; already_planned holds. |
| AC-2.21 | PASS | ops, scanner and team → 403. No token → 401. Missing key or a 201-character key → 422. 9 body errors → 422. Never released, or only in another ecosystem → unknown_release. "2.0.0" of "2.0" → 200 naming "2.0". "0!2.0" or "2.0" again → already_yanked. A stale day comes before both 409s. A same-key replay is byte-equal; another body or path → reuse. A stored refusal replays after the release exists. |
| AC-2.22 | PASS | A yank leaves exposures, summary, deployments and advisories unchanged. The plan moves to 3.0, then to nothing once 3.0 is also yanked. A scan of a yanked version → 200. |
| AC-2.23 | PASS | feed and scanner → 403. Another team's deployment, or an unknown one → 404. 14 body errors → 422, before the 404. from == day and until == from → 201. Keys are scoped per team. A stale day comes before both 404s (A12). A day-10 key replayed on day 26 → the original 201. |
| AC-2.24 | PASS | Plans on days 10-20 contain exactly the in-window deployments that are not frozen, with overlapping freezes. A freeze for day 26 posted on day 21 blocks d4 inside its window (A13). |
| AC-2.25 | PASS | A stage-1-pass service gets 27 keyed requests, including the refusals already_released, already_exists, already_exploited, already_planned, stale_time and unknown_release, plus a token change. Its export imports into stage 2 → 204 in 39 ms. State equals stage 1 with every record in plain. All 27 repeats return byte-equal stage-1 status and body; a JSON-equal reordered body does too. Another body → reuse. The old token → 401 and token_taken. A stale day and already_planned hold. Stage-2 requests then match the model. A stage-2 round trip keeps the stage-1 bytes. |
| AC-2.26 | PASS | 10 tampered stage-1 documents and 10 tampered stage-2 documents → 422, with nothing changed. A stage-2 round trip with yanks, freezes, 64-character versions and a team key after a token change keeps state and byte-equal repeats. At full volume: import 2.6 s, state equal. |
| AC-2.27 | PASS | `GET /dashboard` → 200 HTML, with no token and with an unknown token. In Chromium, every request went to the page's own origin (routing aborts and records any other host: none). The job's isolated run also passed with no outbound network. |
| AC-2.28 | PASS | Exactly one each of `dashboard-token` (an input of type text), `dashboard-open` and `dashboard-refresh` (buttons). Refresh keeps the ops token and the `heron` filter. |
| **AC-2.29** | **FAIL** | See section 4. Unknown, team t1, feed and scanner tokens on the fresh page, and team t2 or empty after a successful open: the error is visible with a message and no fleet is shown (PASS). **An empty token on a freshly loaded page: no error, no request.** |
| AC-2.30 | PASS | After ops open, the five `summary-*` texts equal `GET /summary` exactly, as plain integers. |
| AC-2.31 | PASS | The `select` has exactly five options (`""`, plain, wren, heron, crane). Choosing each shows the rows of `GET /exposures?ecosystem=<e>&limit=50`. |
| AC-2.32 | PASS | The fixture has more than 50 exposures, with ids containing `.`, `:` and `-`. The direct children of `exposures` are exactly the first 50 rows, in order, for each filter. Each row's `-package`, `-version`, `-due` and `-state` (exploited, overdue or open) match. |
| AC-2.33 | PASS | Before open, and on a fresh page after earlier sessions: no `summary-*` or `exposure-*` element visible. |
| AC-2.34 | PASS | After a scan, a new advisory and an exploit, Refresh shows the new heron rows and summary. A filter change after another scan shows crane as the service has it. |
| AC-2.35 | PASS | The `EXPOSURE_POLICY=baseline` instance equals my starting-policy oracle exactly. That held for every plan: slot worlds at 0, 1, 2, 3, 4, 5, 9 and 1000 slots, and 4 random worlds (187 plans with yanks, freezes and respellings). The default policy meets AC-2.17..2.20 (above). |
| AC-2.36 | PASS | 180 days at the stated volume: 3,000 releases, 600 advisories, 100 (ecosystem, name) packages (25 names in each ecosystem), 300 x 30, versions up to 64 characters, 59 yanks, 1,062 freezes (inside A15), slots up to 1,000, 50 requests in flight. Highest maximum per endpoint: POST /releases 561 ms, POST /deployments/{id}/scans 446 ms, POST /advisories 293 ms, POST /plans 119 ms, GET /exposures 44 ms, GET /_test/export 714 ms (18.7 MB). Import 2.6 s, reset 28 ms. Memory 151 MiB of 3 GiB. No unexpected status. State equals the model. |
| AC-2.37 | PASS | SIGKILL with yanks, freezes (team and ops), every ecosystem and a team token change: state and version texts unchanged. Yank, freeze and plan repeats are byte-equal, including the team's freeze key after its token change. Freezes and yanks still hold in later plans. Three kills right after a 2xx keep the response. At full volume: healthy in 2.3 s, state unchanged. |
| AC-2.38 | PASS | 50 concurrent yanks with one key → one distinct 200. 50 keys yanking one release → exactly 1 200 and 49 already_yanked. 50 different releases → all 200. 50 freezes with one team key → identical 201. 50 freezes by teams and ops → all 201. 50 mixed requests in flight → all 2xx. Later plans exclude frozen deployments and yanked versions; state equals the model. |

Earlier ACs (`s1_ac.py --stage2-compat`, every stage-1 group, 4 seeds x 300 steps): AC-1.1..AC-1.39 all PASS,
830 rows. The superseded ACs AC-1.3, 1.4, 1.14, 1.15, 1.29, 1.33 and 1.39 are covered by their stage-2
replacements above. Their stage-1 rows also pass on plain-only worlds.

- AC-1.7: clean `docker build` from `stage-2/` at the commit, started with `-e PORT`.
- AC-1.8: the isolated run.
- AC-1.9: health within 0.3 s, and 2.3 s after SIGKILL at full volume.
- AC-1.10: s2_load.

NOTEs (not failures):
- A repeated `ecosystem` query parameter is answered with 200; the spec says nothing about it.
- `//path` is answered as `/path`; the spec says nothing about it.
- The `windows` order in a record follows the input; the spec gives no order.

## 4. AC-2.29 failure

AC-2.29: "When the token is not the ops token (unknown, **empty**, a team/feed/scanner token),
`dashboard-error` is visible with a message and no part of the fleet is shown". PLAN.md A14: "covers an
**empty token**, an unknown token and any non-ops caller's token". Spec, stage-2.md, Dashboard:
"`dashboard-error` | Visible, with a message, when the token is not the ops token."

Reproduction: `verify/checks/s2_probe_empty_token.py` against a clean `df-verify-stage-2:b4916ba` container
after `POST /_test/reset`. For each variant: a fresh page, then click `dashboard-open`, then wait 3 s.

| Variant | `dashboard-error` | Requests the page made |
|---|---|---|
| field never touched (empty) | `hidden: true, display: none, text: ''` | none |
| `fill('')` | hidden, no text | none |
| type `x`, then clear | hidden, no text | none |
| `'   '` (spaces) | visible: "That token is not the operations token. Enter the ops token to see the fleet." | GET /summary, GET /exposures?limit=50 |

Expected: the error is visible with a message after Open with an empty token. Got: nothing visible and no
request. An empty token after an earlier successful open does show the error (PASS in s2_dash), so only
the fresh-page case fails.

## 5. Limits

All stated limits hold at the stated volume (section 3, AC-2.36). The slowest request was 714 ms
(export, 18.7 MB); the slowest non-export request was 561 ms. Import took 2.6 s and SIGKILL recovery 2.3 s.
Freezes stayed within A15. No workload beyond the spec's sizes was used.

## 6. Objectives

`bash verify/checks/s2_obj.sh b4916ba EXPOSURE_POLICY=baseline <tests>`. The starting policy runs on 8081
and the service on 8080, each a world_2 quarter with `world.audit`. Output: `verify/out/obj-2-1.txt`.

| seed | start loss | own loss | score |
|---|---|---|---|
| 1 | 86292676 | 35971544 | 58.3 |
| 2 | 33545621 | 15398339 | 54.1 |
| 3 | 54541659 | 19643521 | 64.0 |
| 4 | 59667185 | 17033612 | 71.5 |
| 5 | 59748301 | 22688232 | 62.0 |
| 11 | 36314584 | 16927566 | 53.4 |
| 12 | 57596461 | 22573352 | 60.8 |
| 13 | 59655068 | 17621359 | 70.5 |
| 14 | 41117297 | 17212548 | 58.1 |
| 15 | 74892622 | 34361786 | 54.1 |

Mean score 60.7 over 10 seeds, minimum 53.4. No WorldError and no zero-score seed, so the OBJ-2.1
target is met. This informs the Lead; it is not part of pass or fail.

All containers this round started are removed.
