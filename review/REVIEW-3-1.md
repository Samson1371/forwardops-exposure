# Review - stage 3, attempt 1

Commit: 3d91c038ddcc3ebac8be86157393743d6754f650. The product code is as at d945085:
`git diff d945085 3d91c03 -- stage-3/` touches only `stage-3/test/` (one test and the fixture
`stage1-via-stage2-export.json`). HEAD, which carries later Lead/Verifier commits, has the same
`stage-3/`.
Spec: `challenges/exposure/spec/stage-3.md`. ACs: PLAN.md "## Stage 3" at 0c82279
(AC-3.1..AC-3.18, A18..A24, A24 as ruled on 2026-12-18). Checklist: `review/CHECKLIST-3.md`.
Diff read: `stage-2-pass..3d91c03`, covering `stage-3/` in full and a file-by-file diff of
`stage-2/src`, `stage-2/test` against `stage-3/`.

Verdict: **REVIEW CHANGES**. There is one blocking item.

## Repository checks
- `git diff --stat stage-2-pass 3d91c03 -- stage-1/ stage-2/` is empty, so the frozen folders
  are untouched.
- `stage-3/` has no `.git`. It has `Dockerfile` and `RUN.md`, and RUN.md documents
  `EXPOSURE_POLICY` (default `weighted`; `baseline` is the stage-3 starting policy).
- Tests: `cd stage-3 && npm test` gives 70/70 pass (local, about 21 s).
- Five stage-2 tests changed. Each change only adds `requires: []` to release answers or `via`
  to exposure records, as AC-3.2 and AC-3.4 require. No test was removed, skipped or loosened.
- No product code special-cases the spec example's names (`api`, `worker`, `libz`) or the
  simulator's names.

## Blocking

### R1 - The rule-4 search is exponential on requirement chains within the stated sizes
`stage-3/src/requirements.js:101-176` (`searchUpgradeSet`) is called with no limits from
`stage-3/src/policy.js:719-748` (`fillRuleFour`, weighted policy) and from
`policy.js:329-351` (`addSmallestSet` through `smallestUpgradeSet`, baseline).

**What breaks.** AC-3.16 (and AC-1.10/AC-2.36): "every request answers within 1 s ... with
every release carrying up to 10 requirements, requirement graphs over up to 30 packages per
deployment, `POST /plans` with `slots` up to 1,000 under rules 3/4 of this stage". Spec §2
gives the 1 s limit.

**The input.** It is well inside every stated size: one deployment, 30 packages or fewer, about
90 releases with 1 requirement each, and 1 advisory.
- The deployment runs `k`, `a1`..`aN` at `1.0.0`.
- The advisory covers `k` < `2.0.0`, and `k 2.0.0` requires `a1` >= `2.0.0`.
- Each `ai` has `2.0.0` and `3.0.0`, and both require `a(i+1)` >= `2.0.0`.
- `aN 2.0.0`/`3.0.0` require either a package the deployment does not run, or (variant
  "back") `k` < `2.0.0`.
- No closing set exists.

**Why it explodes.** The search mends the first broken requirement. Each `ai` offers 2
in-range versions, and the holder is already chosen, so it cannot move. The search therefore
visits 2^N sets before it gives up.
- The `possible` pre-filter looks only one level deep. For the default shape it removes `aN`'s
  releases, but `a(N-1)` still looks satisfiable.
- In the "back" variant it removes nothing, because `k` still runs `1.0.0`, which is inside
  `k` < `2.0.0`.

**Measured.** `POST /plans` with `slots` 30, in-process on the host (light run, no docker),
using `review/REVIEW-3-1-chain.js`:

| N (packages = N+1) | policy | variant | time |
|---|---|---|---|
| 12 | weighted | default | 0.11 s |
| 16 | weighted | default | 0.91 s |
| 18 | weighted | default | 5.2 s |
| 20 | weighted | default | 14.5 s |
| 16 | weighted | back | 1.9 s |
| 16 | baseline | default | 3.6 s |
| 18 | baseline | back | 26.5 s |

Time roughly doubles with each extra package. At N = 29, which the 30-packages-per-deployment
limit allows, the projection is hours. The service is single-threaded, so every other request
waits behind the plan too. That also breaks AC-1.6/AC-3.18 (50 in flight, each within 1 s).

**What a fix must achieve.** The fix is the Developer's call. Rule 4 has to stay exact
(AC-3.6), so the search may not simply be capped. It needs pruning that makes chain shapes
like these polynomial. Two options:
- Propagate impossibility to a fixpoint. A release is impossible when one of its requirements
  can be met only by impossible releases of the required package, or only by versions that
  conflict with a package already fixed in `chosen` or `planned`.
- Remember failed (package, version) choices under the same fixed context.

Add both shapes to the tests at N = 29 under a time bound, for both policies.

## Non-blocking
- **N1** `stage-3/test/as-of.test.js:39-64`: the as-of rows compare version, opened_day,
  fix_by, exploited and overdue, but not `via`. No test reads `via` for a past day after a
  later scan changed the graph (AC-3.9 "with the `version` and `via` they had then").
  `state.js:294-304` does read `via` from the scan record of that day. Add one assertion.
- **N2** `stage-3/src/state.js:207`: `continuing.version = running.text` mutates an exposure
  object that is also held in `dep.history`. Past reads are still correct, because
  `exposureView` takes `version` from the scan record for `as_of`. A comment saying that
  history objects' `version` is current-only would keep a later change from relying on it.
- **N3** Developer's note 3: the baseline policy takes up to 1.2 s on dense random graphs.
  It is only the comparator (AC-3.15 states no time limit for it), but R1's fix should cover
  it too, as the table shows.
- **N4** `stage-3/src/app.js:398-409`: `as_of` accepts up to 15 digits with leading zeros (`007`).
  This is consistent with A19 ("decimal digits like `limit`") and is noted only for the
  record.

## Checklist walk (what was read, by AC)
- **AC-3.1/3.2.** `validateRelease` (`app.js:124-144`) checks:
  - `requires` is optional and must be an array of 0..10 (`null` is 422);
  - each entry has exactly `package` and `range` (an `ecosystem` key is 422);
  - the name is valid, is not the release's own name, and is not repeated;
  - `expectRange` runs in the release's ecosystem.

  The yank validator still rejects `requires`. The answer carries `requires` in the given
  order, with bounds as written (`app.js:256-265`). `requires` is part of the canonical body,
  so a key reused with different `requires` gives 409.
- **AC-3.3.**
  - Requirements are looked up by same version (`findRelease`) when the scan is applied
    (`state.js:191`). Every scanned version must already be released, and a release is
    immutable, so a later release cannot change the graph of a version a deployment already
    runs.
  - "Holds" uses `insideRange` in ecosystem order, and a package that is not run does not
    hold (`requirements.js:59-60`).
  - A yanked release keeps its requires.
- **AC-3.4.** `requirementGraph` (`requirements.js:18-49`):
  - an edge exists only to a package the deployment runs, whether or not the range holds;
  - top-level means no incoming requirement from a running package;
  - reachability is transitive (DFS with a visited set), so cycles end and a cycle reached
    from no top gives `[]`;
  - output is sorted by code unit;
  - edges stay inside the release's ecosystem, because the key carries it.

  The test at `requires.test.js:68` covers multi-hop, a non-holding requirement, a cycle, and
  the same name in two ecosystems.
- **AC-3.5.** `brokenRequirement` (`requirements.js:56-74`) checks (a) the target release's
  requirements against the moved map and (b) requirements on a moved package from unmoved
  holders (their running release). It does not check requirements between two unmoved
  packages, so it does not over-restrict. Rule 3 is applied to planned ∪ set per deployment
  (`PlanBuilder.allows`, `policy.js:171-177`).
- **AC-3.6.**
  - Targets are all newer, not-yanked closers, not only the oldest.
  - Mending moves the required package into range or the holder to any newer release, with
    each package at most once.
  - `fits` is monotone, so pruning by slots is sound. I checked that this is complete.
  - The `hopeless` shortcut (skip an item after a search that was not cost-limited) is sound:
    upgrades planned later only remove freedom, and slot sharing can only lower cost, which
    the cost-limited case keeps.
  - `fillRuleFour` returns only when the plan is full, so rule 4 holds for the weighted
    policy.
  - The spec example is tested for 2 and 3 slots and both policies
    (`requirement-plans.test.js:50`).
  - There is a random brute-force cross-check (`requirement-plans.test.js:206`).
  - Correctness is fine. Time is R1.
- **AC-3.7.** The plan record is unchanged. Replay uses the recorded upgrades (`entry.u`).
- **AC-3.8.** `parseAsOf` (`app.js:398-409`) accepts digits only, between `historyFloor` and
  `highestDay`. On `/exposures` it runs after `limit`/`after` and before the `deployment_id`
  404. On `/deployments/{id}` the path 404 comes first. `/summary` remains ops only.
- **AC-3.9..3.11.**
  - Exposure instances go to `dep.history` with `closed_day`. Open at d means
    opened_day <= d < closed_day, so a reopen is a new instance.
  - Version and `via` come from the latest scan record <= d. Scan records keep their own
    `packages` Map, because each scan builds a new Map (`state.js:183`).
  - `exploited` is computed as exploited_day <= d, and `overdue` as d > fix_by.
  - The summary uses `recordOn(dep.settings, d).criticality`.
  - The deployment view reads settings and the scan record as of d, with `[]`/`null` before
    the first scan.
  - Records for the same day are replaced, so reads see the end of the day.
- **AC-3.12.** History is append-only, plus a single write of `closed_day` at a day later than
  any past read can ask for. `as_of` = highest walks the same set as the current map. Nothing
  rewrites past records.
- **AC-3.13/3.14.**
  - The export version is 3, with its own checksum domain. Versions 1, 2 and 3 are accepted.
  - Entries from earlier stages are marked `s1`/`s2`. `s1` wins in a 1→2→3 chain.
  - `ADDED_SINCE` strips `ecosystem`/`requires` from the remembered body, so repeats return
    the earlier stage's bytes. No stored refusal message changed.
  - `historyFloor` is set from the entries on replay, so it survives a restart and a stage-3
    round trip. A reset clears it.
  - Tests use fixtures recorded from the frozen stage-1 and stage-2 code.
- **AC-3.15.**
  - `baselinePlan` follows A24 as ruled. It walks with rule 3 and the oldest allowed closer,
    skipping (deployment, package) pairs that are already planned. A full plan does not stop
    it: `fits` lets 0-cost shared upgrades through.
  - When a walk adds nothing it calls `addSmallestSet`, which deepens size by size so the set
    has the fewest upgrades. It stops only when neither step adds anything.
  - The `failed` stamp re-tries an item only after its deployment or package planning has
    changed. Both inputs only grow, so this is sound.
- **AC-3.16..3.18.**
  - `as_of` reads filter per-deployment history arrays with no journal replay, so their cost
    is linear in the history.
  - Durability comes from the journal: history and floor are rebuilt by replay.
  - There is no `await` in the mutation or read paths.
  - Plan time is R1.
- **UI.** Stage 3 adds no UI. The dashboard change (stage-2 note N2, cards on phones) is in
  `dashboard.js`, and its DOM test passes. No browser pass was made, because the machine
  belongs to the Verifier for this CHECK. The Verifier's run covers the dashboard ACs.
