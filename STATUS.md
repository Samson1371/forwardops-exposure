# STATUS.md
Owner: Lead. Updated after every report.
Started: 2026-12-16 22:38 UTC   Deadline: none given
Now: stage 1 attempt 1: Reviewer CHANGES (R1) at 7959e4f; waiting on Verifier before FIX

## Stages
| Stage | State | Opened (UTC) | Passed (UTC) | Pass commit | Tag |
|---|---|---|---|---|---|
| 1 | checking | 2026-12-16 22:38 | | | |

## Acceptance criteria (current stage)
| AC | State | Commit | Evidence |
|---|---|---|---|
| AC-1.1 .. AC-1.39 | checking | 7959e4f | dev pre-check: isolated 8/8, claimed stage 1 (checks/ex-s1-dev-02-isolated) |
| OBJ-1.1 | checking | 7959e4f | dev: seeds 1-6 mean score 54.3, no WorldError |

## Check rounds
| Stage | Attempt | Commit | Verifier | Reviewer |
|---|---|---|---|---|
| 1 | 1 | 7959e4f | pending | CHANGES (R1 crash on malformed target; review/REVIEW-1-1.md) |

## Open orders
| To | What | Commit | Sent (UTC) | Chased |
|---|---|---|---|---|
| Verifier | CHECK stage 1 attempt 1 (Reviewer answered 23:51) | 7959e4f | 2026-12-16 23:48 | |

## Non-blocking review notes
(Prep done: Reviewer review/CHECKLIST-1.md @ 2ece263; Verifier verify/checks/s1_*.py @ 82d48a6. Rulings: A9, AC-1.38 export 1 s.)
- R-1-1 N1..N6 (review/REVIEW-1-1.md): N1 `//` targets parsed as host (fixed by R1); N2 idempotency record uses raw pathname; N3 dev restart test not a true kill; N4 import trusts recorded upgrades under valid checksum; N5 >64 MiB body 413; N6 fix_by exactness near 2^53 (beyond stated days).
