# Review - stage 4, attempt 2

Verdict: **REVIEW OK** (0 blocking, 3 non-blocking)
Commit: 360bdd90fa9dd07d2e2763cd9862949d97ea36a5 (on 6abe799, on 20d89b2), folder `stage-4/`
Diff read: `git diff 20d89b2 360bdd9 -- stage-4/`: app.js, journal.js, policy.js,
requirements.js, server.js, state.js, timeline.js, validate.js, versions.js, plus the new
test/incremental.test.js. Frozen stage-1/2/3: no change. Light in-process runs only; no
container, no port other than ephemeral 127.0.0.1 test services.

## (1) Timeline rollback on a late scan (AC-4.8, AC-4.12, AC-4.14)

How it works:
- `State.rebuild(dep, at)` (state.js 358) starts from `Timeline.asOfEndOf(D, scans[at-1])`
  (timeline.js 218). Records closed by the end of D are shared, records open then are copied
  (`ExposureRecord.asOfEndOf`), and records opened after D are dropped.
- It then applies `scans[at..]` and only the advisory revisions and withdrawals dated after D.

Why it is sound:
- Only scans come late, and the late scan has the highest seq. So every other moment of day D
  or earlier is already in the timeline, which reflects every accepted request for days ≤ D.
  Inserting after every same-day scan makes it the last moment of D.
- Shared closed records are never written again. `check` and `note` touch held records only,
  and a later rollback copies rather than mutates.
- The archived timeline is dropped from `dep.timeline`, so its records stay as they were.
- `asOfEndOf` keeps `changes` with day ≤ D and reopens records closed after D. The new
  timeline's `scan` = `scans[at-1]`, the same scan `scanRecord` shared entries with.

Evidence, `review/REVIEW-4-2-oracle.js`:
- It extends REVIEW-4-1-oracle.js. Every release now requires a random set of other packages,
  so `via` follows the requirement graph and changes when another package's version changes.
  60% of scans are late (up to 15 back). 35% repeat a deployment's last list, or that list with
  one package moved (shared entries, via-only changes).
- Every `GET /exposures` and `GET /summary` read is compared field by field with an oracle
  that walks the accepted requests in moment order: now, `as_of` = every day, and `known` =
  as_of, +1, +3, +10 and highest. Fields: version, via, opened_day, fix_by by severity of the
  day read, exploited, overdue, accepted_until, and every summary count including risk.
- 360bdd9: **40 seeds × 160 steps, all reads equal**. The same oracle on 20d89b2: 3 seeds
  equal.
- Sanity check: the oracle with `via` forced to `[package]` fails, so `via` is really checked.
- REVIEW-4-1-oracle.js also still passes.

## (2) N2: one archive per rise of the highest day (AC-4.14)

- `rebuild` pushes an archive only when the last archive's seq is below the last rise's seq.
- `recordsFor` reads the first archive with seq ≥ cutoff, and every cutoff is the seq of a
  rise (`cutoffAfter` → `raises`). Of the late scans between two rises, every cutoff ≤ the
  first one's seq resolves to that first one's archive; no cutoff falls between it and a later
  one. So the skipped archives are unreadable and the claim holds.
- The oracle's `known` reads after many late scans per rise agree (above). The new test
  `a deployment keeps the records of one late scan per rise` passes.

## (3) Scans re-check only changed packages; via-only changes

- `Timeline.applyScan` (timeline.js 201) skips `check` for a package whose entry is the
  previous scan's entry (same object, hence same version). Exposures to its advisories can only
  have changed at advisory moments, which are checked at their own moment: in order through
  `recheck` over `deploymentsByPackage` (what runs now), and in a rebuild through the replayed
  moments.
- A changed `via` is noted on the held records of that package (`noteVia`).
- Held records of packages the scan drops are checked, which closes them.
- Covered by the oracle runs above, which include repeated lists and via-only changes.

## (4) Preparation only with no request in flight (AC-3.5, AC-4.18, AC-4.22)

- `preparingAhead` (server.js 76): `idle()` = no request in flight and no release-settle timer.
  `requestStarted` runs on every request; `requestEnded` runs on `res` 'close' and calls
  `start()`. `step` stops when not idle. The settle timer clears itself, then calls `start()`.
- No wake-up is lost: every path that ends a busy period calls `start()`.
- Plans cannot see stale data. Preparation only readies requirement graphs keyed by running
  releases (`Preparation`, `keptRequirements` stamped by `allReleasesStamp`), and `Planning`
  takes them through `forNextPlan`. Running fewer or later steps changes timing only, never a
  plan.
- Under constant load preparation does not run and a plan does the work itself; see N2.

## (5) Import checksum, journal texts, canonical JSON (AC-4.19, AC-4.20)

- Current documents: the checksum comes from `ExportLedger` over `doc.entries`, which is
  sha256(domain + `[` + canonical texts joined by `,` + `]`), the same as `checksumOf`.
- Older documents keep `checksumOf`. Foreign or edited documents → 422 before any state change.
- `journal.rewrite(entries, ledger.texts)` writes the same `JSON.stringify(entry)` lines as
  before.
- `canonical` fast path (`inKeyOrder`): 200,000 random values (numeric-like keys, out-of-order
  keys, unicode, nested) plus parsed FloatLiteral documents → **0 differences** from the plain
  sorted-key canonical form.
- Idempotency: the canonical form is now computed lazily from the stored raw body. No code
  mutates a request body after it is stored (no assignments to body fields in app.js), so a
  repeat compares exactly as before. Stage-3 byte-equal replays are unchanged
  (`earlierStageView` path untouched).

## (6) Dense plans (AC-3.6, AC-3.16c, AC-4.18)

- `Breaks` (requirements.js 85) keeps each search level's broken requirements and rechecks only
  those of and on the package just chosen. Rechecked: planned requirements on it, earlier path
  requirements on it, its own requirements, and incoming requirements from packages that are
  not moving. Dropped: entries whose holder or required package is that package. That covers
  every requirement a move can change.
- `fillRuleFour` computes closers lazily and marks items without closers hopeless. The order
  and the result are unchanged, since `closersOfAny` reads only state.
- `compareNumberLists` / `compareWren` fast paths are equivalent (the wren core is always 3
  numbers).
- Evidence: `review/REVIEW-3-4-fuzz.js stage-4/src 3000` gives **53,923 searches × 5 engines
  against brute force, 27,974 with a set, all ok**. In-process `upgrade-search`,
  `requirement-chains` and `requirement-plans` tests: 18/18.

## Other evidence

- In-process, light: incremental, journal, retries, late-and-known, revisions, acceptances,
  as-of and api tests: 50/50.
- I did not run the timing suites, to keep the machine quiet for the Verifier. Timing (AC-4.22)
  is the Verifier's call.

## Blocking

none

## Non-blocking

- N1 `stage-4/src/state.js` `summaryOn`: carried from R-4-1 N1, not done. `as_of`/`known`
  summaries still walk every record per request. The Verifier's load decides; caching each
  `(as_of, known)` pair once highest > known stays the cheap fix.
- N2 `stage-4/src/server.js:82`: with requests always in flight, preparation never runs and
  each plan does the full preparation itself. That is correct, but plan latency under a steady
  read load is the un-prepared one. The Verifier's starting-policy load covers it.
- N3 `stage-4/src/requirements.js:85` `Breaks`: its correctness rests on the search adding
  exactly one upgrade per level (depth = `chosen.size − 1`) and on `planned` being fixed for
  the search. Worth an assertion or a comment at `searchUpgradeSet`, so a future change to the
  search order does not silently break it.
