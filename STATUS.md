# STATUS.md
Owner: Lead. Updated after every report.
Started: 2026-12-16 22:38 UTC (stage 1 job); stage 2 job 2026-12-17 04:32 UTC; stage 3 job 2026-12-18 04:17 UTC; stage 4 job 2026-12-19 03:46 UTC   Deadline: none given
Now: stage 4 PASSED at 2513638 (tag stage-4-pass, pushed 2026-12-20 03:16 UTC). Tuning stopped after round 2 (no improvement). AAR.md written; DONE sent.

## Stages
| Stage | State | Opened (UTC) | Passed (UTC) | Pass commit | Tag |
|---|---|---|---|---|---|
| 1 | passed, folder frozen | 2026-12-16 22:38 | 2026-12-17 00:26 | c53f4fc | stage-1-pass (pushed) |
| 2 | passed, folder frozen | 2026-12-17 04:32 | 2026-12-17 06:10 | aee8174 | stage-2-pass (pushed) |
| 3 | passed, folder frozen | 2026-12-18 04:17 | 2026-12-19 03:04 | 36ecd46 | stage-3-pass (pushed) |
| 4 | passed, folder frozen | 2026-12-19 03:46 | 2026-12-20 03:16 | 2513638 | stage-4-pass (pushed) |

## Acceptance criteria (current stage)
| AC | State | Commit | Evidence |
|---|---|---|---|
| AC-4.1 .. AC-4.21, AC-4.23, AC-4.24 | pass | 2513638 (also 360bdd9, 20d89b2) | verify/VERIFY-4-T1.md, verify/VERIFY-4-2.md, verify/VERIFY-4-1.md |
| AC-4.22 | pass at 2513638 and 360bdd9 (fail x1 at 20d89b2: dense W=50 plans; import > 10 s) | 2513638 | verify/VERIFY-4-T1.md, verify/VERIFY-4-2.md |
| Carried stage-1/2/3 ACs | pass | 360bdd9 | verify/VERIFY-4-2.md |
| OBJ-4.1 | Verifier seeds 301-303 at 360bdd9: standard 54.2/58.0/49.8, shared 74.7/69.1/66.2, staggered 74.5/68.3/67.5, interrupted 71.5/66.7/62.5 (mean 65.2, min 49.8, no zero). Seeds 201-203 at 20d89b2: standard 53.4, shared 69.4, staggered 69.2, interrupted 66.0 (overall 64.5, no zero). Developer estimate (12 default-size quarters, all audited): standard 53.7/73.8/70.4, shared 66.3/80.9/79.7, staggered 65.9/79.5/77.0, interrupted 62.9/77.5/74.5 | 20d89b2 | READY report |

(Stage 1: AC-1.1..AC-1.39, OBJ-1.1 pass at c53f4fc. Stage 2: AC-2.1..AC-2.38, OBJ-2.1 pass at aee8174. Stage 3: AC-3.1..AC-3.18, OBJ-3.1 pass at 36ecd46, verify/VERIFY-3-4.md.)

## Tuning rounds (stage 4, max 3)
| Round | Commit | Seeds tuned on | Fresh seeds | Score per profile | Checks still pass |
|---|---|---|---|---|---|
| 1 | 2513638 (0.2 value discount: unconfirmed upgrades 14 d, idle teams 4 d; weighted only) | 101-110 (Developer: standard 62.7->66.6, shared 70.3->72.8, staggered 70.2->73.4, interrupted 66.9->69.9, mean 67.5->70.7) | 401-403 (Verifier) | 2513638 / 360bdd9: standard 57.5/53.4, shared 69.2/66.6, staggered 68.0/65.0, interrupted 66.6/63.6; overall 65.3/62.2; better on 12/12 quarters; none reaches 70 | VERIFY PASS (verify/VERIFY-4-T1.md: isolated 8/12/6/6 claimed stage 4; s4_ac 415/0; dense max 821 ms; load 36/0, plans max 792 ms) + REVIEW OK (review/REVIEW-4-T1.md) |
| 2 | none (no improvement) | Developer: 101-110 and 401-403; share 0.5/0.1/0.02, likelihood weight, idle-team off, exploit-timing model, low-severity acceptance hazard, lookahead 7/14/21; best variant mean 70.6 vs 70.7 (101-110), 65.4 vs 65.3 (401-403) | 501-503 not run (no candidate) | standard moved <= 0.3 points; remaining loss is slot capacity, not ranking | n/a; tuning stopped under rule (f) |

## Check rounds
| Stage | Attempt | Commit | Verifier | Reviewer |
|---|---|---|---|---|
| 1 | 1 | 7959e4f | PASS (verify/VERIFY-1-1.md: 8/8 isolated, 771/771 own, OBJ mean 53.0) | CHANGES (R1 crash on malformed target; review/REVIEW-1-1.md) |
| 1 | 2 | c53f4fc | PASS (verify/VERIFY-1-2.md: 8/8 isolated, 834/834 own, OBJ mean 53.0) | OK (review/REVIEW-1-2.md) |
| 2 | 1 | b4916ba | FAIL (AC-2.29 empty token shows no error; all else PASS; verify/VERIFY-2-1.md @ 881cac0) | CHANGES (R1 empty token; AC-2.29; review/REVIEW-2-1.md @ ded92e0) |
| 2 | 2 | aee8174 | PASS (8/8+12/12 isolated; AC-2.29 fixed; verify/VERIFY-2-2.md @ 898a6b7) | OK (R1 fixed; review/REVIEW-2-2.md @ 394bb9e) |
| 3 | 1 | 3d91c03 (d945085 + test only) | FAIL (AC-3.16: 1 of 3 full-volume runs, scan 1,568 ms, export 1,043 ms; all else PASS: isolated 8/8, 12/12, 6/6 claimed 3; OBJ mean 65.9 min 50.0; verify/VERIFY-3-1.md @ 2e22007) | CHANGES (R1 rule-4 search exponential on a 30-package requirement chain: N=18 5.2 s weighted, 26.5 s baseline; AC-3.16, AC-3.18; review/REVIEW-3-1.md @ 80cb850) |
| 3 | 2 | fce812f | FAIL (AC-3.16 chain with V newer versions: 1 dep V=99 2.7-3.3 s, 300 deps V=10 22-23 s; 1 full-volume plan 1,147 ms; AC-3.18 49-50/50 reads >1 s behind a chain plan; all else PASS, isolated 8/12/6 claimed 3, OBJ mean 65.9; verify/VERIFY-3-2.md @ b099da2) | CHANGES (R1 fixed; R2 narrowing starts at level 3, chain with V newer versions ~V^3 branches: 1 dep V=99 3.6-4.6 s, 300 deps V=10 ~22 s; AC-3.16, AC-3.18; review/REVIEW-3-2.md @ 092fc52) |
| 3 | 3 | 1bea43c | FAIL (AC-3.16b family 2 closing chain fleets 300x99 slots 5: 38-45 s; family 3 dense W=5/20/50 default 3.1-41 s (49a8437); AC-3.18 50/50 >1 s behind it; 1 full-volume plan 1,002 ms; all else PASS, isolated 8/12/6 claimed 3, OBJ mean 65.9; verify/VERIFY-3-3.md @ 78e14ff) | CHANGES (R2 fixed; R3 dense random graphs 300 deps x 30 pkgs x 100 versions, 10 reqs: W=5 6 s, W=20 41-48 s, linear in deployments; AC-3.16; review/REVIEW-3-3.md @ de2f732) |
| 3 | 4 | 36ecd46 | PASS (isolated 8/12/6 claimed 3; s3_ac 499/0; AC-3.16b default plans max 883 ms, W=50 seeds 2-4 842/821/874 ms, closing fleets max 659 ms, starting policy family (1) max 703 ms; AC-3.18 0/50 >= 1 s; OBJ mean 65.9; verify/VERIFY-3-4.md @ e9ffeaf) | OK (no blocking; rule 4 exact, 53,923 fuzz searches x 5 engines agree with brute force; 236 plans equal a fresh planner's; review/REVIEW-3-4.md @ b2f450c) |
| 4 | 1 | 20d89b2 | FAIL (AC-4.22: dense family (3) W=50 slots 1000 default policy 7/16 plans >= 1 s (891-1252 ms; stage-3 image 903-961 ms, 0/8); full-volume import 9.6-11.7 s default (5/10 >= 10 s), 10.2-12.1 s starting (10/10); all else PASS: isolated 8/12/6/6 claimed 4, s4_ac 415/0, compat s1 828 s2 569 s3 395 dash 33 /0, loads 36/0 both policies, AC-4.23/4.24 pass; OBJ seeds 201-203 means standard 53.4, shared 69.4, staggered 69.2, interrupted 66.0; Docker killed 3x by Developer rig; verify/VERIFY-4-1.md @ 284ca77) | OK (no blocking; independent oracle 30 quarters x 140 steps incl. now/as_of/known all fields match; in-process 123/125, 2 dense-plan timing tests flaky under host load, same on frozen stage-3; review/REVIEW-4-1.md @ e2b0e17) |
| 4 | 2 | 360bdd9 | PASS (isolated 8/12/6/6 claimed 4; s4_ac 415/0 + 5 allowed notes; quiet dense W=50 16/16 < 1 s max 854 ms (noisy rounds 1160/1126 with Reviewer runs; stage-3 control up to 1492 ms); imports 3.6-5.8 s; default load 36/0 max plan 980 ms; starting load 35/0/3 NOTE; families 0 FAIL; SIGKILL 4.8/5.3 s; compat all 0 FAIL; OBJ seeds 301-303 mean 65.2 min 49.8; verify/VERIFY-4-2.md @ 3f28d8e/bfa068d) | OK (no blocking; rollback = from-scratch rebuild on 40 seeds x 160 steps, all reads equal; dense-plan fuzz 53,923 searches x 5 engines ok; 50/50 in-process; N1 summaryOn walks all records, N2 preparation starved under constant load (each plan prepares itself), N3 requirements.js:85 assert; review/REVIEW-4-2.md @ 8fd0b83) |
| 4 | T1 (tuning) | 2513638 | PASS (isolated 8/12/6/6 claimed 4; s4_ac 415/0 + 5 notes; quiet dense W=50 0/16 >= 1 s max 821 ms; load 36/0 plans max 792 ms; import 3.1 s; SIGKILL 4.6 s; OBJ seeds 401-403 mean 65.3 vs 62.2 at 360bdd9; verify/VERIFY-4-T1.md @ e986a4d) | OK (rules 3/4 and baseline untouched; review/REVIEW-4-T1.md @ 03e45ff) |

## Open orders
| To | What | Commit | Sent (UTC) | Chased |
|---|---|---|---|---|
| Developer | BUILD stage 4: READY 05:57 at 20d89b2 (npm test 125/125; fast check claimed stage 4, 8/8 12/12 6/6 6/6) | | 2026-12-19 03:52 | closed |
| Reviewer + Verifier | CHECK stage 4 attempt 1: REVIEW OK 06:16, VERIFY FAIL 12:11 | 20d89b2 | 2026-12-19 05:58 | closed |
| Developer | FIX stage 4 attempt 1 (AC-4.22 dense plans, import time); cleared to use the machine | 20d89b2 | 2026-12-19 12:13 | 17:32 resent after Developer session restart; READY 17:41 at 360bdd9 (dense W=50 max 842 ms; import 3.1-4.0 s; SIGKILL restart 4.6-4.8 s; slowest write 603 ms) | closed |
| Reviewer + Verifier | CHECK stage 4 attempt 2: REVIEW OK 17:51, VERIFY PASS 21:12 | 360bdd9 | 2026-12-19 17:45 | closed |
| Developer | TUNING round 1 (commit to stage-4/, pre-check): TUNING READY at 2513638; told to run nothing during TUNE-CHECK 1 | 360bdd9 | 2026-12-19 21:15 | closed |
| Reviewer + Verifier | TUNE-CHECK 1 (tuned vs 360bdd9, fresh seeds 401-403): REVIEW OK 22:45 at 03e45ff; VERIFY PASS at e986a4d | 2513638 | 2026-12-19 22:40 | closed |
| Developer | TUNING round 2 (standard profile first; fix_by outside upgrade windows; Reviewer T1 N1 idleTeams): 03:16 "no improvement", nothing committed, nothing running | 2513638 | 2026-12-20 01:53 | closed |
| Developer | PREP tuning round 1: TUNING READY 07:56 (tmp-dev/tune, weighted only: unreported-upgrade and idle-team discounts; 6 new tests; in-process seeds 101-106 means standard 68.3, shared 73.7, staggered 73.6, interrupted 70.5); held until verdict | 20d89b2 | 2026-12-19 06:01 | closed |
| All seats | ORDER: nobody but the Verifier touches Docker/WSL until the verdict | | 2026-12-19 06:36 | closed (verdicts in) |
| Reviewer | PREP REVIEW tuning round 1: DONE 09:15 at dba04b1, no blocking; N1 confirm-by-scan rule, N2 fresh seeds, N3 LF (forwarded to Developer) | tmp-dev/tune | 2026-12-19 09:14 | closed |
| Developer | ORDER: stop idle rig server PID 51660 (18081) and any other own process; watcher logged rig sweeps 01:21-01:54 local and port-kill at 01:15/01:38/01:46 local overlapping the default-policy load (load still passed) | | 2026-12-19 09:25 | 09:26 stopped 51660 (+ parent 81236); full command-line listing shows nothing else; 07:57 report was wrong (filter failed) | closed |
| Developer | ORDER: stop tuning rig by exact PID, remove port-based kill, nothing heavy until verdict; confirm 'rig stopped' | | 2026-12-19 06:55 | 07:06 chased; 07:57 confirmed: nothing running, svc.sh now kills only its recorded PID, no other kill-by-port/name script | closed |
| Reviewer | PREP stage 4: DONE 03:53 at 3db4e78 (review/CHECKLIST-4.md); N1 -> RULING A27 at 73d9e6a | | 2026-12-19 03:52 | closed |
| Verifier | PREP stage 4: DONE 04:37 at d04c3eb (verify/checks s4_*); question -> RULING A32 | | 2026-12-19 03:52 | closed |

Closed stage 3 orders: CHECK 4 (sent 00:44; REVIEW OK 00:59, VERIFY PASS 03:04). BUILD fresh (sent 13:12, resent 23:24; READY 00:40 at 36ecd46: npm test 103/103, fast check claimed stage 3, family (3) W=50 slots 1000 max 912 ms, closing fleets ≤ 634 ms, s3_load plans max 620/623 ms default/baseline). CHECK 3 (sent 11:06; REVIEW CHANGES 11:22, RULING re-plan 11:25, VERIFY FAIL 13:11). FIX 2 (sent 09:28, READY 11:05 at 1bea43c: npm test 89/89, fast check claimed stage 3, chain fleets ≤ 250 ms, full-volume plans max 684 ms). CHECK 2 (sent 07:31; REVIEW CHANGES 07:46, VERIFY FAIL 09:27). FIX 1 (sent 07:03, READY 07:30 at fce812f: npm test 78/78, fast check claimed stage 3, full-volume load 30/30 max scan 646 ms, export 163 ms). CHECK 1 (sent 05:30, amended 05:31 to 3d91c03; REVIEW CHANGES 05:34, VERIFY FAIL 07:02). BUILD (sent 04:22, READY 05:29 at d945085: fast check 8/8, 12/12, 6/6, claimed stage 3; npm test 69/69). PREP Reviewer (sent 04:22, DONE 04:26 at ecd8f35 review/CHECKLIST-3.md; no AC objections; risk points forwarded to Developer as BUILD addendum). PREP Verifier (sent 04:22, DONE 05:17 at d5dbe4e; question on A24 answered by RULING 05:18, PLAN.md 0c82279).
Closed earlier orders: stages 1 and 2, all answered within 20 min.

## Non-blocking review notes
- R-4-T1 N1: stage-4/src/policy.js idleTeams discounts every deployment of a team for up to 4 days after one ignored plan, overdue exposures included (value choice; rule 4 still fills). Passed to tuning round 2.
Stage 4 R-4-2: N1 state.js summaryOn walks every record per as_of/known request (carried R-4-1 N1); N2 server.js:82 under constant load preparation never runs and each plan prepares itself; N3 requirements.js:85 Breaks relies on one upgrade per level and fixed `planned` (assert/comment at searchUpgradeSet).
Stage 4: R-4-1 N1 state.js:534 as_of/known summaries walk every record per request (slowest 178 ms; s4 load decides; cache each (as_of, known) once highest > known); N2 state.js:359 dep.archives keeps a full record list per late scan, unbounded (fine at stated volume, ~300 MB heap); N3 test/requirement-dense.test.js:111 wall-clock 1 s asserts flake under parallel load; N4 Dockerfile:9 copies test/ into the image.
Stage 1 (stage-1/ frozen):
- R-1-1/1-2: N3 dev restart test not a true kill; N4 import trusts recorded upgrades under a valid checksum (A8 met); N5 >64 MiB body gets 413; N6 fix_by exactness near 2^53 (beyond stated days).
- V-1-1: windows returned in given order ([5,1]); day 2^53+1 refused 422 (beyond stated limits).
- V-1-2: `//health`, `//deployments/d1` answered like single-slash paths; spec defines no path normalization.

Stage 2 (stage-2/ frozen):
- R-2-1/2-2: N1 browser console logs the API's intended 401/403 on dashboard error states; N2 at 390 px the exposures table scrolls sideways (Version, Fix by, State off-screen); N4 freeze body deployment_id failing the id pattern gets 422, not 404 (consistent with stage-1 body ids); N5 weighted look-ahead capped at 60 days for long freezes (value estimate only). N3 closed in aee8174.
- V-2-1/2-2: repository check reports "stage-2/ has no room-2.json" (the human adds it after the run).
- Environment: isolated builds in WSL failed with "error getting credentials" for node:22-alpine until the image was pulled locally (Docker credsStore desktop.exe).

Stage 3: V-3-4 (not findings): closest margins 918 ms POST /releases (starting-policy load), plans 883/874 ms; scans p95 257-393 ms; rule 4 on dense W=5/W=20 not checked by the Verifier's exact search (it hits its cap; every plan there is empty; the Reviewer's fuzz against brute force agrees); starting policy on family (2) closing fleets 2.8-3.5 s at slots 1000/30 (non-blocking under the ruling). R-3-4 N1 state.js:346 JSDoc for summary() sits above changed(); N2 server.js:81 preparation step() runs from setImmediate outside the request guard, an exception there would stop the process (no within-limit input found that throws); N3 dense family (3) at slots 1000 has little room under 1 s (867-912 ms measured). R-3-3 N1 (closed in 36ecd46) comment that warm-up runs before the real journal loads. R-3-2 (closed in 1bea43c): N2 search memo lives one search/plan (add comment); N3 export ledger keeps a second ~18 MB text copy (add comment). R-3-1 (closed in fce812f): N1 no as_of test of via after a later graph-changing scan; N2 state.js:207 shared exposure object needs a comment; N3 baseline plans up to 1.2 s on dense graphs (comparator, no stated limit); N4 as_of accepts leading zeros and up to 15 digits (consistent with A19). Stage-2 N2 fixed in stage 3 (dashboard cards at 390 px).
