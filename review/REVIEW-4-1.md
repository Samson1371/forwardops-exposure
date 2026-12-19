# Review - stage 4, attempt 1

Verdict: **REVIEW OK** (0 blocking, 4 non-blocking)
Commit: 20d89b223fe9f4c3a1bcd3acd498fec3e6ebf746, folder `stage-4/`
Against: `challenges/exposure/spec/stage-4.md`, PLAN.md "## Stage 4" (AC-4.1..AC-4.24, A25..A32,
rulings A27 @ 73d9e6a and A32 @ 2377881), checklist `review/CHECKLIST-4.md` @ 50decb1.
Diff read: `stage-3-pass`..20d89b2 restricted to `stage-4/`, plus `diff -r stage-3 stage-4`.

## Evidence

- Frozen folders: `git diff --stat stage-3-pass 20d89b2 -- stage-1 stage-2 stage-3` is empty;
  no `.git` under `stage-4/`.
- Tests: `diff -r stage-3/test stage-4/test` changes only record shapes (new fields
  `amended_day`, `withdrawn_day`, `accepted_until`), the export domain (v3 → v4) and one
  `summaryOn` call signature. Nothing deleted, skipped or loosened. 3 new files (22 tests) name
  AC-4.1..AC-4.24 and A25/A26. A stage-3 session recorded from the frozen service backs the
  byte-equal check (AC-4.19).
- Own run, in-process, while the Verifier's containers (vs1..vs4) were running:
  `node --test --test-concurrency=1 test/*.test.js` → 123/125. The 2 failures are timing tests
  (`requirement-dense` W=20 / W=50, "plans within 1 s": 1247 ms / 1473 ms). In the same minute the
  frozen `stage-3/` failed the same two tests (1241 ms / 2140 ms), so it is host load, not a
  regression. Timing is the Verifier's call (AC-4.22).
- Independent oracle, `review/REVIEW-4-1-oracle.js`: random quarters with 4 deployments,
  4 packages and 5 versions. Steps: in-order scans and scans up to 15 days late, advisories,
  range/severity amendments, withdrawals, exploit flags with `since`, acceptances, criticality
  changes. Every `GET /exposures` and `GET /summary` read is compared with an oracle that works
  the spec out moment by moment from the accepted requests: now, `as_of` = every day 0..highest,
  and `known` = as_of, +1, +3, +10 and highest. It compares every record field, including
  `opened_day`, `fix_by` by severity of the day read, `exploited`, `overdue` and
  `accepted_until`, and every summary count including `risk`. Result: 30 seeds × 140 steps
  (highest days 26..89), **all reads equal**. Sanity check: an oracle copy that ignores the
  `known` cut-off fails, so the comparison can fail.
  Run: `node review/REVIEW-4-1-oracle.js stage-4/src 30 140`.

## Checklist walk

A. Amendments/withdrawals (AC-4.1..4.5).
- `validateAmendment` (`app.js:165`) parses `ranges` in the advisory's ecosystem with the shared
  `expectRange`; `severity` is 0..100; it needs at least one of them; unknown fields → 422.
- The path 404 comes before body validation, so the advisory lookup is safe.
- `Advisory.amend` keeps per-moment revisions (`timeline.js:80`).
- `recheck` re-applies rule 2 at that moment for every deployment that runs the package now
  (`state.js:283`).
- Withdrawal takes the advisory out of `liveByPackage`; `rangesAt` returns null from the
  withdrawal moment on.
- 409 withdrawn covers all three routes, in A25 order on `exploited` (`app.js:362`).
- `advisoryView` adds the two new fields last; one view serves all five answers.
- Keys: the three POSTs go through `runMutation` and the journal like the others.

B. `since` (AC-4.6).
- `expectInt(since, 0, day)`; `null`, booleans and strings → 422 (A26).
- `since` < `published_day` → 409 before_publication.
- `exploitedSeq` hides a flag from `known` views cut off before it.

C. Moments and rule 5 (AC-4.7..4.10).
- Moment = (day, seq). `nextMoment` runs only for requests past the stale check, and replay
  numbers them the same way.
- `fix_by` is never stored: `ExposureRecord.fixByOn(day)` uses `severityOn(day)`. The only
  `fix_by` reads left are the planner's, through the `fix_by` getter, which uses severity now.
  Plans are made now, so that is correct.
- `overdue` and weight are 0 or false when accepted (`state.js:420`, `:490`, `:547`).

D. Late scans (AC-4.11, 4.12).
- `earliestDay` (`app.js:471`): scans only, `max(highest − 14, importFloor)`; earlier-stage
  entries keep their own day rule.
- `applyScan` inserts after every scan of the same day. Only the moment-latest scan becomes what
  the deployment runs now; `last_scan_day` is the maximum.
- A scan dated before the highest day rebuilds that deployment from all its moments (its
  scans, plus every revision and withdrawal of any advisory of a package it ever ran).
- The scan's 200 body shows the deployment now.
- A32: scans may only name released versions (`unknown_release`, `app.js:419`). So sharing
  unchanged entries with the previous scan (`scanRecord`, `state.js:323`) cannot leave a
  release unresolved.

E. `known` (AC-4.13, 4.14).
- `parseKnown` runs after `as_of`; floor = max(as_of, importFloor); range up to highest.
  Without `as_of`, empty or non-integer → 422.
- Cut-off = seq of the first rise of the highest day above `known` (`raises`, `state.js:130`).
  That matches the acceptance-order prefix reading in CHECKLIST-4.
- `recordsFor` takes the first archive kept by a late scan at or after the cut-off; otherwise
  the current records. Every other request after the cut-off has day > known ≥ as_of, so it
  cannot change the day read.

F. Acceptances (AC-4.15, 4.16).
- Body exactly the 4 fields; `until` ≥ `day`; team (own) and ops only.
- Order is stale_time, then 404, then 409 not_exposed against the exposures held now. Unknown
  and withdrawn advisories give not_exposed.
- Stored per pair (A29). `acceptedUntil` takes the highest `until` covering the day read.

G. Plans (AC-4.17, 4.18, 4.21).
- Plans change no packages.
- The `packageMatrix` stamp now includes `coverageStamp`, which changes on publish, a ranges
  amendment and withdrawal. Advisories are live objects, so severity amendments need no new
  stamp.
- Rule 4 (`fillRuleFour`, the `unclosed` sets) and the baseline list skip exposures accepted on
  the plan's day.
- `EXPOSURE_POLICY=baseline` is documented in RUN.md; the default is `weighted`.

H. Import/export/durability (AC-4.19, 4.20, 4.23).
- Export v4; v1..v3 still verify.
- `ADDED_SINCE[1..3]` strip `amended_day`/`withdrawn_day` from earlier-stage repeats. They are
  the last keys, so the stage-3 key order is unchanged.
- Floors: stage-3 entries set `importFloor` (scan and `known`); stage-1/2 entries also set
  `historyFloor` (A27 as ruled). Both are worked out during replay, so they survive a restart
  and a round trip.
- Replay runs in acceptance (journal) order.

I. Limits and concurrency (AC-4.22, 4.24): handlers run synchronously, as in stage 3. The
measurements are the Verifier's; see N1.

K. General.
- No special-casing of shipped-check values; `src/` reads nothing under `test/`.
- No runtime network calls, no credentials, no CRLF in `src/`.
- Dockerfile is unchanged from stage 3. RUN.md documents build, run, PORT and
  EXPOSURE_POLICY.

## Blocking

none

## Non-blocking

- N1 `stage-4/src/state.js:534` - `summaryOn` for `as_of`/`known` reads walks every
  deployment's full record list on each request. The Developer measured the slowest such
  handler at 178 ms at full volume. 50 of them in flight on one Node thread would queue past
  1 s, so the Verifier's full-volume load decides (AC-4.22). Cheap fix: by AC-4.14, a
  `(as_of, known)` answer never changes once highest > known, so cache it per pair from then on
  (and per `as_of` until the next late scan or late `since`).
- N2 `stage-4/src/state.js:359` - `dep.archives` keeps a deployment's whole record list for
  every late scan, with no bound. Fine at the stated volume (the Developer reports a ~300 MB
  heap peak); a comment saying so would help.
- N3 `stage-4/test/requirement-dense.test.js:111` - wall-clock 1 s assertions fail under host
  load (they failed on frozen stage-3 at the same time). Not a test defect, but expect them to
  flake whenever a container check runs in parallel.
- N4 `stage-4/Dockerfile:9` - `COPY test ./test` ships the tests in the image (carried from
  stage 3); nothing uses them at run time.
