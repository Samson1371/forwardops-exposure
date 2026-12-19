# Reviewer checklist - stage 4 (prep)

Source: `challenges/exposure/spec/stage-4.md` (amends `stage-1.md` § numbers and `stage-3.md`
named sections), PLAN.md "## Stage 4" @ dbee9a3 (AC-4.1..AC-4.24, OBJ-4.1, A25..A31; every
stage-1/2/3 AC not listed as changed still applies to `stage-4/`). No `test/stage_*` suite read.

Prepared before any stage-4 code exists. Code places named below are the stage-3 ones at
`stage-3-pass` that stage 4 must change; at CHECK the same places are read in `stage-4/`.
Items marked (NB) are non-blocking unless they break a stated AC. Every blocking finding at
CHECK quotes the spec text or AC it breaks.

Diff base for the CHECK: `stage-3-pass`..<CHECK sha>, restricted to `stage-4/`, plus:
- [ ] `git diff --stat stage-3-pass <sha> -- stage-1/ stage-2/ stage-3/` is empty (frozen).
- [ ] `stage-4/` holds no `.git`; `stage-4/RUN.md` and `stage-4/Dockerfile` build and start
      from a fresh clone; RUN.md names `EXPOSURE_POLICY=baseline` and says the default is the
      improved policy (AC-4.21); PORT env honoured.
- [ ] `diff -r stage-3/test stage-4/test`: no test deleted, skipped or loosened, except tests
      for superseded ACs (AC-1.2 exposure lifecycle, AC-1.5 fixed fix_by, AC-3.12 last sentence
      "never changes afterwards", AC-3.15 policy); each such change maps to AC-4.8 / AC-4.9 /
      AC-4.10/4.14 / AC-4.21 and is replaced by a stage-4 test.

Stage-3 architecture the review leans on: event-sourced journal (`journal.js`), state rebuilt
by `App.replay` re-running every entry in **acceptance order** (`app.js:553`); incremental
state in `state.js`: `dep.exposures` (open now), `dep.history` (exposure objects with
`opened_day`/`closed_day`, day granularity), `dep.scans` per-day records (`recordOn`),
`fix_by` stored on the exposure at open (`openExposure`, `state.js:402`), `exposureView`
(`state.js:308`) computing `exploited`/`overdue`; `runMutation` (`app.js:590`) holds the single
stale_time check `body.day < state.highestDay` and `ADDED_SINCE`/`earlierStageView` for
earlier-stage replays; planner caches in `policy.js` stamped on releases/yanks only.

Key design fact to check against: every non-scan request has `day` ≥ highest, and any
accepted request with `day` > k raises the highest above k. So "the requests accepted before
the first accepted request with `day` > known" (AC-4.14) is a **prefix of acceptance order**.
A correct `known` view = the state after that prefix, read at `as_of`. Late scans in that
prefix are included even when their `day` ≤ known was below the then-highest.

## A. Amendments and withdrawals (AC-4.1..AC-4.5; A25, A31)
- [ ] Routes `POST /advisories/{id}/amendments` and `/withdrawal` exist; feed only, every other
      caller 403 (AC-1.21 ext.); check order 401 → 403 → 404 path id → 422 body+key → key
      replay/reuse → stale_time → 409 withdrawn (AC-1.19, A25).
- [ ] Amendment body: `day` + at least one of `ranges`/`severity`; neither → 422; unknown
      field → 422; `ranges` 1..10, each exactly `introduced`/`fixed`, bounds versions of the
      **advisory's** ecosystem (not a body ecosystem), `introduced` strictly older (AC-2.15);
      `severity` integer 0..100 (bool, float, string, null → 422). Same validator as
      `POST /advisories` (`validateAdvisory`, `app.js:143`), not a copy that drifts.
- [ ] Only the given fields change; `amended_day` = day even when values are unchanged (A31).
- [ ] Ranges amendment re-evaluates rule 2 **at that moment** for every deployment running the
      package (`deploymentsByPackage`): version leaves all new ranges → exposure closes at
      that moment; enters → new exposure, `opened_day` = amendment day; stays inside →
      same exposure continues (opened_day unchanged).
- [ ] Severity amendment changes no stored `fix_by`; fix_by is derived per read (section C).
- [ ] Withdrawal: body `{day}` only; closes every open exposure to the advisory at that moment;
      later scans / amendments never open one (`advisoriesFor` excludes it, or rule 2 checks
      withdrawn); plans never target it.
- [ ] 409 withdrawn for amend, withdraw and `exploited` on a withdrawn advisory; nothing
      changes (a 409 is not accepted, so the highest day stays: AC-1.12).
      For `exploited`: withdrawn before already_exploited before before_publication (A25).
- [ ] Advisory record everywhere (create, amend, withdraw, exploited, GET) carries current
      `ranges` (as written) and `severity`, `amended_day`, `withdrawn_day` (null when none),
      plus the stage-3 fields. One `advisoryView` used by all five.
- [ ] Ranges stored with their parsed form; amendment replaces both text and parsed ranges
      **in a per-moment history**, so `as_of` reads of earlier days use the ranges then.
- [ ] Idempotency-Key required on the three new POSTs (1..200; missing/empty/201 → 422);
      caller-scoped; replay returns first response incl. a first 409; different body/path →
      409 idempotency_key_reuse; journalled so replays survive restart and export/import.

## B. Exploits found late (AC-4.6; A25, A26)
- [ ] `since` optional; present → integer 0..`day`; negative, > day, float, `true`, `null`
      (A26), string, `"3"` → 422. Unknown fields still 422.
- [ ] `since` < `published_day` → 409 before_publication (after withdrawn/already_exploited).
- [ ] `exploited_day` = since (or day). Reads of day d: `exploited` = exploited_day ≤ d; weight
      ×10 on days ≥ exploited_day — including past days already read (as known now), so any
      stage-3 per-day cache of past reads is invalidated by a flag with `since` < highest.
- [ ] With `known`: a flag accepted after the cut-off is invisible (exploited false, ×1).

## C. Exposures over time and rule 5 (AC-4.7..AC-4.10)
- [ ] Moment order = (day, acceptance seq). Same-day requests apply in acceptance order; a late
      scan at day d accepted after other day-d requests sits after them.
- [ ] State at a moment: deployment runs its last scan up to the moment (nothing before the
      first); advisory has the ranges/severity of its last amendment up to the moment, covers
      nothing before publication or from withdrawal on.
- [ ] Exposure = maximal run of moments where rule 2 holds; `opened_day` = first moment's day;
      a stop and a later hold = new exposure (also within one day). End-of-day read of d =
      state after the last moment with day ≤ d (open-and-closed-within-day never shows).
- [ ] Version change inside a range keeps the exposure (AC-1.2 behaviour retained by AC-4.8).
- [ ] `fix_by` = opened_day + offset(severity **on the day read**): now → severity now; `as_of`
      d → severity at end of d; `known` → severity at end of `as_of` in the prefix view. No
      stored fix_by survives from stage 3 (`openExposure` sets `fix_by`; every reader of
      `exposure.fix_by` — `exposureView`, `weight`, `summaryOn`, policy list order, dashboard —
      must use the derived value). Grep `fix_by` across `stage-4/src`.
- [ ] Severity amendment raising severity can make an old exposure overdue at once (correct);
      lowering it can clear overdue. Reads of days before the amendment unchanged.
- [ ] `overdue` = day read > fix_by AND not accepted on day read. Summary `overdue` same.
- [ ] Weight (AC-1.34 ext.): criticality(d) × severity(d) × (10 if exploited_day ≤ d) ×
      (5 if d > fix_by(d)); 0 when accepted on d. `risk` sums these; `open_exposures` and
      `exploited_open` still count accepted ones.
- [ ] Open now = holds after every accepted request; `GET /exposures`/`/summary` without
      `as_of` equal `as_of` = highest (AC-3.12 first part still applies).
- [ ] `via` and `version` of a read = those of the scan in effect at the end of the day read
      (moment order), for exposures opened by amendment/publication too.

## D. Late scans (AC-4.11, AC-4.12; A28)
- [ ] stale_time for scans only: `day < highest − 14` → 409 (highest − 14 accepted, − 15
      refused); every other route keeps `day < highest`. The check lives in `runMutation`
      per route, still after key replay (AC-1.19). Late scan does not raise highest
      (`Math.max`).
- [ ] After a stage-3 import: scan with day < document's highest → 409 stale_time, even
      within 14 days. Floor survives restart and export/import. After a stage-1/2 import a
      late scan before the document's highest is unspecified: accept or 409 are both fine,
      not a finding (A27 ruling, PLAN.md 73d9e6a).
- [ ] A late scan between two scans S1 < L < S2 changes the run only on [L, S2); before S1's
      scans and from S2 on unchanged. A late scan with day equal to an existing scan's day is
      after it in moment order (wins that day).
- [ ] Late scan rewrites the deployment's exposures for every moment from L to the next scan:
      opened_day moves earlier when the late scan extends a hold; an exposure splits into
      two when the late scan breaks a hold (later part reopens at the next scan's day);
      closed exposures can appear; `version`/`via` of those days follow the late scan.
      Interaction with advisories published/amended/withdrawn inside [L, S2) is evaluated
      per moment (an advisory published at day P with L < P < S2 opens at P).
- [ ] `last_scan_day` = max scan day; `packages` now = moment-latest scan; the late scan's own
      200 body shows the deployment now (not the late scan's packages).
- [ ] `GET /deployments/{id}?as_of=d` uses the moment-latest scan with day ≤ d (AC-3.11 ext.).
- [ ] A28/A32 (PLAN.md 2377881): a late scan of day d may name a release accepted with a later
      `day`; reads of day d (now view of that day, `as_of`, and `known` once the scan counts)
      build `via` and rule 3 from that release's `requires` as released. Release lookup
      (`findRelease`) is by version, not filtered by release day; replay in acceptance order
      reproduces the same.
- [ ] Planner caches keyed on a deployment's graph/packages (`keptRequirements` graphs,
      `policy.js:271`) are invalidated when a late scan changes packages **now** and not
      corrupted when it does not.

## E. Reading what was known (AC-4.13, AC-4.14; A27, A30)
- [ ] `known` accepted only on `GET /exposures` and `GET /summary`; ignored on
      `GET /deployments/{id}` (A30). `known` without `as_of` → 422; non-integer, empty, `1.0`,
      `-1`, < as_of, > highest, < import floor → 422; checked after `as_of` (which itself is
      after `limit`/`after` on exposures).
- [ ] Cut-off = acceptance prefix before the first accepted request with day > known (2xx only;
      refusals and replays are not requests "accepted"). Late scans with day ≤ known accepted
      after that point are excluded; late scans accepted before it are included.
- [ ] Everything in the record follows the view: version, via, opened_day, fix_by (severity at
      end of as_of in the view), exploited, overdue, accepted_until; summary counts with
      `day` = as_of. Order, team scoping, `deployment_id`, `ecosystem`, `limit`/`after`/
      `has_more` as for `as_of`.
- [ ] Stability: once highest > known, `(as_of, known)` never changes. Any cache keyed by
      (as_of, known) must not be filled while known == highest (a later same-day request or
      late scan still changes that view) — or must be invalidated.
- [ ] Criticality/settings in the view: `changes` accepted after the cut-off excluded.
- [ ] Implementation is not a full journal replay per read at full volume (AC-4.22); if it is,
      measure it (section I).

## F. Accepted risk (AC-4.15, AC-4.16; A29)
- [ ] `POST /acceptances`: team (own) and ops; feed/scanner → 403. Body exactly
      `{deployment_id, advisory_id, until, day}`; missing/extra field, ids not per AC-1.16,
      `until` non-integer/bool/< day → 422. Order: 422 → key → stale_time → 404 deployment
      (unknown, or another team's for a team) → 409 not_exposed (no open exposure **now**,
      incl. unknown or withdrawn advisory, A25).
- [ ] 201 body `{"acceptance": {deployment_id, advisory_id, from: day, until}}`; replays 201.
- [ ] Stored per (deployment, advisory) pair, not per exposure instance (A29): covers a reopened
      exposure on days from..until; never removed; overlapping all count.
- [ ] `accepted_until` on every exposure record (now, as_of, known) = max `until` among
      acceptances with from ≤ d ≤ until for the day read; else null. Acceptance not visible
      on reads of days before `from`, nor in a `known` view cutting it off.
- [ ] Accepted on d → overdue false, weight 0; summary `risk`/`overdue` follow; counts of open
      and exploited_open unchanged.
- [ ] Dashboard (AC-2.27..2.34) takes `overdue` from the exposure record, not its own
      `day > fix_by` (`dashboard.js:163` reads `exposure.overdue`: keep it so).

## G. Plans, rule 4, upgrades that fail (AC-4.17, AC-4.18, AC-4.21)
- [ ] Plan changes no packages/exposures (AC-4.17); no "already planned upgrade" memory that
      stops a later plan re-planning the same upgrade.
- [ ] Rule 3 (AC-3.5) and rule 4 use current ranges (amendments), skip withdrawn advisories,
      and use packages now (moment-latest scan). Planner caches that hold advisory ranges or
      "closer" versions per advisory (`closerCache`, `allCloserCache`) are rebuilt per plan or
      stamped on amendments/withdrawals.
- [ ] Rule 4: an exposure accepted on the plan's day neither forces slots nor counts as a gap;
      a plan with fewer than `slots` slots is allowed only when no rule-3-allowed set of one
      deployment closes an open **unaccepted** exposure.
- [ ] Default policy may still close accepted exposures with spare slots (not forbidden); the
      baseline (`EXPOSURE_POLICY=baseline`) = stage-3 policy with every exposure accepted on
      the plan's day left off the list — and nothing else changed (list order weights now
      use derived fix_by/severity now). Env var parsed once; unknown value behaviour documented.
- [ ] Policy weights/order use severity and fix_by **now** (amended), weight 0 for accepted.

## H. Upgrades, export/import, durability (AC-4.19, AC-4.20, AC-4.23)
- [ ] EXPORT_DOMAINS gains v4; v1..v3 documents still verify; anything else (bad checksum,
      unknown version, edited body) → 422 and state unchanged.
- [ ] Stage-3 document: entries marked stage 3 (like `s1`/`s2`); `ADDED_SINCE[3]` strips the
      stage-4-only fields (`amended_day`, `withdrawn_day`, and any other new field in a
      replayable response) so a §12 repeat is **byte-equal** to the stage-3 body (key order
      unchanged). `ADDED_SINCE[1]`/`[2]` extended with the same fields.
- [ ] Replayed stage-3 POST /advisories after a stage-4 amendment still returns the stored
      first body (published values), not current values.
- [ ] Floors after a stage-3 import: scan floor and known floor = document's highest; no as_of
      floor beyond the one the stage-3 document itself carried. After stage-1/2: as_of floor =
      document highest, so known (≥ as_of) is floored too; scan floor either way (A27 ruling
      73d9e6a). Floors computed during replay so
      they survive restart and a later stage-4 export/import.
- [ ] Stage-4 round trip keeps amendments, withdrawals, since, acceptances, late-scan history
      and the `known` history: the export preserves acceptance order (journal order), not a
      day-sorted order. Every (as_of, known) read equal before/after.
- [ ] Restart (SIGKILL) replays in acceptance order; journal entry written before the response
      is released for all three new POSTs and late scans.
- [ ] Reset/import within 10 s at full volume including the replay of late scans (no O(n²)
      rebuild per entry during replay).

## I. Limits and concurrency (AC-4.22, AC-4.24)
Full volume: 20 teams, 300 deployments, 100 packages, 3,000 releases, 600 advisories, 30
packages per deployment, 180 days; 2 vCPU / 3 GiB; up to 50 in flight; every request ≤ 1 s.
- [ ] Late scan 14 days back: cost bounded by one deployment × affected window × its packages'
      advisories — no whole-world rebuild per scan.
- [ ] Amendment/withdrawal: cost bounded by deployments running the package (≤ 300) × their
      history; no whole-world rebuild.
- [ ] `known` read worst case (as_of = known = small day, and as_of = 0 / known = highest − 1)
      at full volume; with 50 in flight on one Node thread every queued request still ≤ 1 s,
      so per-read cost must be a few ms, not hundreds.
- [ ] Memory of per-moment histories (300 deps × 180 days × 30 packages, plus advisory
      versions and acceptances) within 3 GiB; no per-day full snapshots of the world unless
      measured.
- [ ] Plans of the AC-3.16b families and world_4 profiles under AC-4.18 within 1 s (default on
      every family; baseline on full-volume quarters).
- [ ] Same key concurrently on new POSTs → one effect, all get the first response (stage-3
      in-flight key handling covers the new routes).
- [ ] Late scan + `known` read + `as_of` read interleaved with writes: no read sees a half-
      applied rebuild (synchronous apply, or copy-on-write).

## J. Tests (blocking: an AC with no test, or a test that cannot fail)
- [ ] One or more tests per AC-4.1..4.21 in `stage-4/test`, including: amendment ranges
      open/close, severity moves fix_by only from the amendment day, withdrawal closes and
      blocks, 409 withdrawn ×3, since 422/409 and past-day exploited, late scan window 14/15,
      late scan splitting and extending exposures, last_scan_day vs packages, `known` with a
      late scan before and after the cut-off, (as_of, known) stability, acceptance 201/403/
      404/409/422 and accepted_until/overdue/weight, rule 4 ignoring accepted, plan not
      changing packages, stage-3 import byte-equal replay + scan/known floors, stage-4 round
      trip, restart durability of new state, baseline policy selection.
- [ ] Timing tests or evidence for late scan / known / plan at full volume (AC-4.22).

## K. General
- [ ] No special-casing of values from shipped checks or `world_4.py` quarters; no reading of
      test files at runtime; no runtime network calls; no credentials; LF endings.
- [ ] Optional stage-3 cleanups R-3-4 N1/N2 if done do not change behaviour.

## AC readings checked against the spec (PREP)
No AC misreads the spec. Notes for the Lead (non-blocking):
1. AC-4.19 / A27 scan floor after a stage-1/2 import: the spec states the scan floor only for
   stage-3 documents ("After such an import, a scan dated before the highest `day` the
   document records is `409 stale_time`"). A27 extends it to stage-1/2 documents; the
   `known` floor is implied there by AC-3.13's `as_of` floor (known ≥ as_of ≥ floor), the
   scan floor is an assumption. I will not block on either reading.
   Lead ruling (PLAN.md 73d9e6a): A27 rewritten; for stage-1/2 documents either answer to a
   late scan before the document's highest day is acceptable and not a finding.
2. AC-4.14's "before it first accepted a request with a `day` greater than `known`" makes the
   view an acceptance-order prefix (every non-scan request has day ≥ highest). I review the
   implementation against that equivalence.
