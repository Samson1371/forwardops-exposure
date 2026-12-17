# AAR.md
Owner: Lead. After-action review, track exposure, job: stage 1 of 4 only.

## Mission
Build `stage-1/`: a complete Exposure HTTP service (Dockerfile, RUN.md, source) that meets the stage-1 spec, passes the shipped stage-1 checks, and plans with lower quarter loss than the spec's §14 starting policy.

## Result
- Stage 1: **passed** at `c53f4fc` (tag `stage-1-pass`, pushed). Folder frozen.
- Stages 2-4: not attempted. The job covered stage 1 only.
- Shipped checks (isolated mode, clean clone): "claimed stage: 1 on the shipped checks", stage-1 suite 8/8.
- Verifier's own checks: 834/834 on every AC, at the spec's full stated volume.
- OBJ-1.1: world_1 score vs §14 baseline, mean 53.0 (min 46.3) over seeds 1-5 and 11-15. No WorldError, no audit difference.

## Timeline (UTC)
| Time | Event |
|---|---|
| 2026-12-16 22:38 | Job received; stage 1 spec opened |
| 22:40 | PLAN.md: AC-1.1..1.39, OBJ-1.1, A1..A8 (`ef4f9fb`) |
| 22:42 | BUILD to Developer (3 parts); PREP to Reviewer and Verifier |
| 22:44 | Ruling A9: GET /exposures limit/after 422 before deployment_id 404 (Reviewer question) |
| 23:03 | Ruling: AC-1.38 export held to 1 s, not 10 s (Verifier dispute, §2 table) |
| 23:48 | READY FOR CHECK `7959e4f` (committed 23:33); CHECK attempt 1 |
| 23:50 | REVIEW CHANGES: R1, one malformed request target (`GET //[`) killed the process (review/REVIEW-1-1.md) |
| 00:08 | VERIFY PASS `7959e4f` (verify/VERIFY-1-1.md); FIX attempt 1 sent |
| 00:09-00:11 | READY FOR CHECK `c53f4fc`; CHECK attempt 2 |
| 00:11 | REVIEW OK `c53f4fc` (review/REVIEW-1-2.md) |
| 00:26 | VERIFY PASS `c53f4fc` (verify/VERIFY-1-2.md); tagged and pushed |

Stage 1 wall clock: 1 h 48 min. Check rounds: 2.

## What the checks caught
- **Reviewer, R1 (blocking):** `new URL(req.url)` ran outside the request guard in `stage-1/src/server.js`. An unauthenticated `GET //[` threw ERR_INVALID_URL and exited node. After that, `/health` gave ECONNREFUSED (§4, AC-1.17/1.18). Fixed in `c53f4fc`: the target is parsed from the raw origin-form string, a malformed target gets 404 not_found, and a last-resort guard covers each request. New raw-socket tests fail on `7959e4f` and pass on `c53f4fc`. The Verifier added its own reproduction: 18 malformed targets, with `/health` checked after each one.
- **The Verifier passed attempt 1.** Its black-box suite did not cover malformed request targets. Code review caught R1, which is why both checks are needed.

## What worked
- Front-loaded PREP: the Reviewer and the Verifier read the spec and wrote their checklist and checks while the Developer built. Attempt 1 verdicts took 2 min (review) and 20 min (verify); attempt 2 took about 2 min and 15 min.
- Spec disputes came up before the first check and were settled in two one-message rulings (A9, AC-1.38 timing). No disputes during the check rounds.
- The Developer measured OBJ-1.1 against a switchable §14 baseline. The Verifier confirmed the score on seeds the Developer did not tune on.

## What broke
- The first build shipped a process-killing input path. Its own 23 tests and the shipped checks did not reach it.
- My AC-1.38 first draft gave export 10 s, which the spec does not allow. The Verifier caught it before any check ran.

## What to change
- Add a standing AC on every service stage: "no request, however malformed, stops the process; /health answers after it". Put raw-socket malformed targets in the Verifier's prep checks.
- When copying a limits table into ACs, quote the exact endpoints each limit names instead of grouping by feature.

## Numbers
- Check rounds: 2. FIX orders: 1. Re-plans (three-strikes): 0. Rulings: 2. Chased silences: 0.
- Non-blocking notes left open: N3-N6 (Reviewer) and V-1-1/V-1-2 (Verifier), listed in STATUS.md. All are beyond the spec's stated limits or already within its rules.
