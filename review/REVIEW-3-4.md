# Review stage 3, attempt 4

- Commit reviewed: `36ecd466828b1cc1f9138c4c022a4012ae8afdc5` (a3ee35b..36ecd46 on top of attempt 3 at 1bea43c).
- Diff read: `git diff 1bea43c 36ecd46 -- stage-3` in full for `src/` (requirements.js, policy.js,
  server.js, state.js, app.js, warmup.js), plus the new and changed tests (plan-reuse, summary,
  upgrade-search, requirement-dense, requirement-chains, warmup).
- Spec: stage-3.md (§ starting policy, rule 3, rule 4), the AC list from the CHECK, and the rulings
  AC-3.16a/b/c (PLAN.md 4549611) and the baseline timing ruling (PLAN.md 6d1d531). Checklist:
  `review/CHECKLIST-3.md`.

Verdict: **REVIEW OK**. No blocking items. Open item R3 from attempt 3 (timing on dense family (3)) is
behaviour and is the Verifier's call; the code no longer has a shape that is linear in deployments
or exponential within the 3.16b families (see C).

## A. Frozen stages, durability (AC-1.11, AC-3.17)

- `git diff --stat 1bea43c 36ecd46 -- stage-1 stage-2` is empty. No nested `.git`.
- `stage-3/src/journal.js` and the export code are unchanged in this range (empty diff). Acknowledgement
  still waits on `journal.whenDurable(...)` (server.js); the new `ahead.changed()` runs before it and
  only schedules work, it writes nothing.
- Replay still applies plans from recorded upgrades (`entry.u`), never recomputed (app.js:372-374).

## B. Rule 4 exact (AC-3.6, AC-3.15, AC-3.16c)

New: `StayOrMove` (requirements.js:1532-1706) behind `findUpgradeSet` / `fewestUpgradeSet`,
reached from `exactSet` / `exactFewest` (policy.js:1082-1118) when the quick DFS with
`QUICK_NARROWINGS = 64` (policy.js:33) runs out.

- No cap answers "no set": the quick searches return `visitLimited` at 64 narrowings and fall back to
  `findUpgradeSet` / `fewestUpgradeSet`, which have no size, visit or time bound. Baseline:
  `exactFewest` grows the size from `atLeast` until found or no longer size-limited; fewest-upgrade set
  as §"A starting policy" asks ("add such a set with the fewest upgrades"; ties are not fixed by the
  spec). No branch budget in the baseline (ruling 6d1d531 met).
- Pruning is sound:
  - `floor` counts only packages whose running release is gone (must move) and their cheapest left
    release; `affordable` drops a release only when its price over its package's floor exceeds the
    budget left over the total floor (one narrowing rules out every target over the slot budget).
    Costs are per (package, release) and additive within one deployment's set.
  - `clashes`: a stayable package whose running release clashes with nothing another package can
    still take is never branched; staying is consistent with every remaining choice and costs 0.
    `more` (fewest extra packages forced to move by any one moving package's choice) is a valid
    lower bound for the size limit.
  - `stuck` (requirements.js:775) records only status 0 (no set whatever the size or budget; a
    priced branch is turned into COST_LIMITED first, requirements.js:1652), keyed by the narrowed
    values of the unplanned packages; it holds across budgets, costs and plans. `forNextPlan`
    (requirements.js:800) drops `deadEnds` and the trie (used by the budgeted DFS) and keeps
    `stuck` (used only by the unbudgeted search), so kept state cannot change an answer.
- Baseline probe (policy.js:610-618): one exact existence search over the union of the package's
  listed closers; no set for the union means none for any subset. Failures are reused only for
  subsets of failed closer lists (`failureFor`), within a pass in which the plan does not change.
- Independent check, `review/REVIEW-3-4-fuzz.js` (my own generator, not the shipped tests): 3,000
  random deployments of 4-7 packages, 1-5 releases each, requirements in any direction incl. a
  package not run, planned upgrades that hold, slot costs 0/1, budgets 0-4, rank on/off; one graph map
  shared by every search of a world and carried over 3 "plans" with `forNextPlan`. Each search
  compared with brute force over every set for `findUpgradeSet`, `fewestUpgradeSet`,
  `searchUpgradeSet`, `smallestUpgradeSet` and `searchUpgradeSet` near-first:
  `ok: 53923 searches x 5 engines against brute force, 27974 with a set` (existence, rule 3, budget,
  minimal size for the fewest engines, `costLimited` when slots are the reason).
- Shipped tests: upgrade-search.test.js:272 compares the stay-or-move search with every valid set
  (1,500 seeds) and can fail on existence, size and the size-limited flag; :408 checks a kept graph
  searches as a fresh one.

## C. Plans after earlier plans, between-request preparation (AC-3.16b, AC-3.7)

- `keptRequirements` (policy.js) keeps the catalogue and graphs keyed by `allReleasesStamp()`
  (count of releases + yanks; both only grow, yank of a yanked release is refused), so any release or
  yank starts afresh. Graph ids are the running releases; a scan gives a new packages map and a new id.
  `Planning` takes only graphs of releases some deployment still runs, each `forNextPlan()`.
- `Preparation.step` (policy.js) builds the same graph, `unplannedValues` and single upgrades a plan
  builds first, with the same `newer` list (`packageMatrix` versions from `firstIndexNewerThan`,
  yanked dropped) as `Planning.newer`. Caches are per State (WeakMap), so reset and import start empty.
- server.js `preparingAhead`: one deployment per `setImmediate`, started 50 ms after releases settle;
  a request waits at most one deployment's step.
- Independent check, `review/REVIEW-3-4-reuse.js`: running service vs a fresh `makePlanner(policy)`
  on the same state before each `POST /plans`, with releases (with requirements), yanks, advisories
  and rescans between plans, some plans after an 80 ms idle (preparation runs), slots 1000/12/5/3,
  then a restart on the same data dir. Weighted and baseline, seeds 1-3 (20 deployments x 12
  packages x 12 versions) and seeds 4-5 (40 x 12 x 20): 236 plans compared, all identical (plans of
  4-163 upgrades). Also ran a world with a deployment outside its windows, a yanked running version
  and a release requiring a package nobody runs: preparation ran, service stayed up, plans correct.
- Shipped tests plan-reuse.test.js (kept vs fresh after plans and partial preparation, both policies;
  service after idle; restart, import, reset) and summary.test.js: I ran both,
  `node --test --test-concurrency=1 test/summary.test.js test/plan-reuse.test.js` -> 6/6 pass.

## D. Kept /summary (AC-3.10, AC-3.12)

- `State.summary(null)` (state.js:352) is reused only while `changes` is unchanged; `changed()` is
  called first thing in `App.runMutation` (app.js:591) for every mutation, live and replayed,
  including refused ones. Reset and import install a new State. GETs do not mutate. The copy
  returned is of primitives only, so a caller cannot alter the kept one. `as_of` summaries are
  never kept. summary.test.js compares every read with `summaryOn(null)` after each change.

## E. Timing (AC-3.16a/b)

Behaviour, the Verifier's call. My in-process host runs of `review/REVIEW-3-2-shapes.js` this round
overlapped the Verifier's container `vsh` (df-verify-stage-3:36ecd46) and are not clean: dense
family (3) day 1 (slots 1000) 1.0-1.5 s, later days 0.2-0.9 s; chains (family 2) 6-227 ms. The
Verifier's container log shows dense W=5 seed 1 at slots 1000 in 867 ms, measured while my
reuse/fuzz runs were also using the CPU. The margin under 1 s is small on family (3); if any dense
run lands near the limit, re-time it with the machine otherwise idle.

## Findings

Blocking: none.

Non-blocking:
- N1 `stage-3/src/state.js:346` The JSDoc "The summary of §11, now or as of the end of day `asOf`..."
  now sits above `changed()`, with `changed()`'s own comment under it; move it to `summary()` (:352).
- N2 `stage-3/src/server.js:81` `step()` runs from `setImmediate` outside `guarded`: an exception in
  `prepareGraph` would end the process, where the same exception inside a plan request is contained to
  that request. It runs the same code as plans and I found no within-limit input that throws; a
  try/catch that drops the job would keep a fault in preparation from taking the service down.
- N3 Dense family (3) has little room under 1 s at slots 1000 (container 867 ms, W=5 seed 1, with my
  runs alongside); see E.
