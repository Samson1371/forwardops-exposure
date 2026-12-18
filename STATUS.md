# STATUS.md
Owner: Lead. Updated after every report.
Started: 2026-12-16 22:38 UTC (stage 1 job); stage 2 job 2026-12-17 04:32 UTC; stage 3 job 2026-12-18 04:17 UTC   Deadline: none given
Now: stage 3 attempt 1: waiting on Verifier and Reviewer at 3d91c03 (test-only commit on top of d945085; CHECK amended 05:31).

## Stages
| Stage | State | Opened (UTC) | Passed (UTC) | Pass commit | Tag |
|---|---|---|---|---|---|
| 1 | passed, folder frozen | 2026-12-16 22:38 | 2026-12-17 00:26 | c53f4fc | stage-1-pass (pushed) |
| 2 | passed, folder frozen | 2026-12-17 04:32 | 2026-12-17 06:10 | aee8174 | stage-2-pass (pushed) |
| 3 | checking | 2026-12-18 04:17 | | | |

## Acceptance criteria (current stage)
| AC | State | Commit | Evidence |
|---|---|---|---|
| AC-3.1 .. AC-3.18 | checking | d945085 | |
| Carried stage-1/2 ACs | checking | d945085 | |
| OBJ-3.1 | checking (Developer estimate: mean 74.6 over seeds 11-13 x 3 profiles, no WorldError) | d945085 | |

(Stage 1: AC-1.1..AC-1.39 and OBJ-1.1 pass at c53f4fc. Stage 2: AC-2.1..AC-2.38 and OBJ-2.1 pass at aee8174.)

## Check rounds
| Stage | Attempt | Commit | Verifier | Reviewer |
|---|---|---|---|---|
| 1 | 1 | 7959e4f | PASS (verify/VERIFY-1-1.md: 8/8 isolated, 771/771 own, OBJ mean 53.0) | CHANGES (R1 crash on malformed target; review/REVIEW-1-1.md) |
| 1 | 2 | c53f4fc | PASS (verify/VERIFY-1-2.md: 8/8 isolated, 834/834 own, OBJ mean 53.0) | OK (review/REVIEW-1-2.md) |
| 2 | 1 | b4916ba | FAIL (AC-2.29 empty token shows no error; all else PASS; verify/VERIFY-2-1.md @ 881cac0) | CHANGES (R1 empty token; AC-2.29; review/REVIEW-2-1.md @ ded92e0) |
| 2 | 2 | aee8174 | PASS (8/8+12/12 isolated; AC-2.29 fixed; verify/VERIFY-2-2.md @ 898a6b7) | OK (R1 fixed; review/REVIEW-2-2.md @ 394bb9e) |
| 3 | 1 | 3d91c03 (d945085 + test only) | pending | pending |

## Open orders
| To | What | Commit | Sent (UTC) | Chased |
|---|---|---|---|---|
| Reviewer, Verifier | CHECK stage 3 attempt 1 (amended to 3d91c03 at 05:31) | 3d91c03 | 2026-12-18 05:30 | |

Closed stage 3 orders: BUILD (sent 04:22, READY 05:29 at d945085: fast check 8/8, 12/12, 6/6, claimed stage 3; npm test 69/69). PREP Reviewer (sent 04:22, DONE 04:26 at ecd8f35 review/CHECKLIST-3.md; no AC objections; risk points forwarded to Developer as BUILD addendum). PREP Verifier (sent 04:22, DONE 05:17 at d5dbe4e; question on A24 answered by RULING 05:18, PLAN.md 0c82279).
Closed earlier orders: stages 1 and 2, all answered within 20 min.

## Non-blocking review notes
Stage 1 (stage-1/ frozen):
- R-1-1/1-2: N3 dev restart test not a true kill; N4 import trusts recorded upgrades under a valid checksum (A8 met); N5 >64 MiB body gets 413; N6 fix_by exactness near 2^53 (beyond stated days).
- V-1-1: windows returned in given order ([5,1]); day 2^53+1 refused 422 (beyond stated limits).
- V-1-2: `//health`, `//deployments/d1` answered like single-slash paths; spec defines no path normalization.

Stage 2 (stage-2/ frozen):
- R-2-1/2-2: N1 browser console logs the API's intended 401/403 on dashboard error states; N2 at 390 px the exposures table scrolls sideways (Version, Fix by, State off-screen); N4 freeze body deployment_id failing the id pattern gets 422, not 404 (consistent with stage-1 body ids); N5 weighted look-ahead capped at 60 days for long freezes (value estimate only). N3 closed in aee8174.
- V-2-1/2-2: repository check reports "stage-2/ has no room-2.json" (the human adds it after the run).
- Environment: isolated builds in WSL failed with "error getting credentials" for node:22-alpine until the image was pulled locally (Docker credsStore desktop.exe).

Stage 3: none yet. Optional cleanup offered in BUILD 3: N2 (dashboard table at 390 px), N4 (freeze body id 422 vs 404) — only if cheap, never a gate.
