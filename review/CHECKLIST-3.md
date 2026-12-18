# Reviewer checklist - stage 3 (prep)

Source: `challenges/exposure/spec/stage-3.md` (amends `stage-1.md` § numbers and `stage-2.md`
named sections), PLAN.md "## Stage 3" @ 22fa9e5 (AC-3.1..AC-3.18, OBJ-3.1, A18..A24; every
stage-1/2 AC not listed as changed still applies to `stage-3/`). Simulator read for intent
only: `test/world_3.py` (`holds`, `tops`, `World.broken`, `World.closing`, `past`), `held.py`.
No `test/stage_*` suite read.

Prepared before any stage-3 code exists. Code places named below are the stage-2 ones at
`stage-2-pass` that stage 3 must change; at CHECK the same places are read in `stage-3/`.
Items marked (NB) are non-blocking unless they break a stated AC. Every blocking finding at
CHECK quotes the spec text or AC it breaks.

Diff base for the CHECK: `stage-2-pass`..<CHECK sha>, restricted to `stage-3/`, plus:
- [ ] `git diff --stat stage-2-pass <sha> -- stage-1/ stage-2/` is empty (frozen folders).
- [ ] `stage-3/` holds no `.git`; `stage-3/RUN.md` and `stage-3/Dockerfile` build and start
      from a fresh clone; RUN.md names the policy env var and its default (AC-3.15).
- [ ] `diff -r stage-2/test stage-3/test`: no test deleted, skipped or loosened, except tests
      for superseded ACs (AC-2.19 rule 4, AC-2.35 policy); each such change maps to AC-3.6 /
      AC-3.15 and is replaced by a stage-3 test.

Stage-2 architecture the review leans on: event-sourced journal (`journal.js`), state rebuilt
by `App.replay` re-running every request entry (`app.js:473`), plans replayed from recorded
upgrades (`entry.u`), stage-1 entries marked `s1` and answered through `stageOneView`
(`app.js:46`), export = entries + checksum with a per-version domain (`EXPORT_DOMAINS`).

## A. Requirements input and record (AC-3.1, AC-3.2, AC-3.3; A18)
`validatePackageVersion` (`app.js:94`) is shared by release and yank; `requires` must be an
optional field of the release only (a yank with `requires` stays 422 as an unknown field).
- [ ] `requires` optional; absent -> `[]`. Present and not an array (incl. `null`, object,
      string) -> 422. 0..10 entries; 11 -> 422.
- [ ] Entry: plain object with exactly `package` and `range`; missing key, extra key
      (incl. `ecosystem`), non-object entry -> 422.
- [ ] `package` validated as AC-1.16 name; equal to the release's own name -> 422; same name
      twice in one list -> 422 (compare names exactly).
- [ ] `range` validated with the existing `expectRange` in the **release's** ecosystem:
      exactly `introduced`/`fixed`, each version-of-ecosystem or null, both versions ->
      `introduced` strictly older (same version written differently -> 422, AC-2.15). Both
      null allowed (as §3).
- [ ] Named package need not have a release: no 409, no lookup.
- [ ] Any 422 changes nothing (no release, no idempotency record).
- [ ] Record: `{ecosystem, package, version, day, requires}` with `requires` always present,
      entries in given order, bounds as written (text, not normalized). Same in the first
      answer and in §12 repeats.
- [ ] `requires` is part of the idempotency body compare: same key + different `requires` ->
      409 idempotency_key_reuse. Same version re-released with other `requires` -> 409
      already_released, first `requires` stands.
- [ ] `requires` stored on the release and looked up by **same version** (`findRelease`),
      not by text: a deployment running `1.0.0+b1` uses the requires of release `1.0.0`
      (AC-2.14). A yank does not remove a release's requires. No release for the running
      version -> requires nothing.
- [ ] "Holds": dep is run by the deployment (same ecosystem) at a version inside the range
      (ecosystem order, AC-2.15 membership). Required package not run -> does not hold (A22).
- [ ] Releases restored from stage-1/2 documents carry `requires: []` in state and in
      reads; their §12 repeats keep the old body (section F).

## B. `via` (AC-3.4; A22)
- [ ] Graph per deployment: nodes = (ecosystem, name) pairs it runs; edge P->Q when the release
      of P's running version lists Q's name and Q is run **in P's ecosystem**. A wren `api`
      requiring `libz` never points at a crane `libz`. Edges exist whether or not the range
      holds. Requirement on a package not run -> no edge.
- [ ] Top-level = running packages with no incoming edge. `via(X)` = names of tops from which
      X is reachable (X itself when X is top). Reachability is transitive (multi-hop), not one
      hop only.
- [ ] Cycle: packages only inside a cycle not reachable from any top -> `[]`; a cycle reached
      from a top -> every member carries that top. Search terminates on cycles (visited set).
- [ ] Output: names only, deduplicated, sorted by plain code-unit compare (not
      `localeCompare`); `[]` never omitted. Present on every exposure record: `GET /exposures`
      with and without `as_of`; any other place an exposure record is returned.
- [ ] `via` follows current state: recomputed (or computed at read time) after a scan that
      keeps an exposure open but changes the graph, **and after a release that adds requires
      for a version a deployment already runs** (release published after the scan). A cache
      keyed only on scans is a finding (world_3 `shown()` recomputes from all published
      releases).
- [ ] Spec example: d runs api, worker, libz; api, worker require libz -> libz exposure
      `["api","worker"]`, api exposure `["api"]`.
- [ ] Cost: computed once per deployment per read, not per exposure x graph walk at 500 rows
      (NB unless it breaks 1 s, AC-3.16).

## C. Plans: rule 3 (AC-3.5) and rule 4 (AC-3.6)
Core risk of the stage. Read `policy.js` (both planners) and any shared "legal" checker.
- [ ] Rule 3 evaluated per deployment with **all** its upgrades on the plan applied together
      (running map overridden by upgrades), never upgrade by upgrade against the old state.
- [ ] (a) For each upgraded package: every requirement of its **target** release (same-version
      lookup) holds against the post-upgrade running map.
- [ ] (b) For every package run afterwards (upgraded or not; non-upgraded ones use the release
      of the version they still run): each requirement whose required package was upgraded
      holds.
- [ ] Not over-restrictive: a requirement between two packages that are both **not** upgraded
      is not checked (a deployment with a pre-existing broken requirement is still upgradable
      elsewhere). Over-restriction makes rule 4 fail (plan short while a set would close).
- [ ] AC-2.17/2.18 unchanged: windows as of plan day, not frozen, package it runs, released,
      not yanked, strictly newer; one upgrade per (deployment, package); slot count with wren/
      heron/crane sharing (same package + same version across deployments = one slot; plain
      each own slot), shared slots counted against existing plan upgrades.
- [ ] Rule 4 replaced: the final plan takes < `slots` slots only when **no set** of upgrades
      of one deployment closes an open exposure, where the set: packages not yet upgraded on
      that deployment in the plan; plan + set within `slots` with sharing; rule 3 holds for the
      deployment's existing + new upgrades together. Single-upgrade check only (stage-2
      AC-2.19 logic) is a blocking finding.
- [ ] Closing target versions: every released, not yanked, strictly newer version outside every
      range of the advisory, not only the oldest. Spec example needs `libz 1.1.0` (oldest
      that fits) and must reject `libz 2.0.0` with `worker 2.0.0` (`[1.1.0, 2.0.0)`).
- [ ] Mending is complete: a broken requirement P->Q is mended by moving Q into range (Q run,
      not yet on the plan for this deployment, newer, released, not yanked) **or** moving P to
      any newer release (whose own requires then apply); recursion until no broken
      requirement or no option; each package moved at most once; slot bound prunes. Compare
      with `World.closing` (DFS on first broken requirement, memo on chosen set). A search
      that only mends one direction (e.g. only upgrades required packages, never the
      requirer) misses the spec example (api/worker must move).
- [ ] No arbitrary cap (depth, set size, version count, time budget) that returns "no set" when
      one exists within spec sizes. A budget is a finding only if a within-limits input
      reaches it and a closing set exists; record the cap and test at it.
- [ ] Spec example (AC-3.6) in tests with 3 slots -> plan has exactly {api->2.0.0,
      worker->2.0.0, libz->1.1.0}; with 2 slots -> exposure may stay open, plan legal (empty or
      not breaking rule 3).
- [ ] Rule 4 holds for **both** planners (baseline and improved): improved policy ends with an
      exact fill pass, not a heuristic one.
- [ ] Plan record and replay unchanged (AC-3.7): `{deployment_id, ecosystem, package,
      version}` as released text; one plan per day; replay from recorded upgrades (`entry.u`),
      never recomputed.
- [ ] 1 s at `slots` 1,000, full volume (AC-3.16): estimate complexity of the search per
      exposure x target x mending branch; look for memoization across exposures of one
      deployment and an early exit once the plan is full. If the search is exponential in a
      within-limits shape (30 packages per deployment, requirement chain, many versions per
      package), hand the Verifier the concrete shape to time.
- [ ] Ruling 2026-12-18 (PLAN.md at 4549611): AC-3.16 replaced by AC-3.16a (every request but
      plans), AC-3.16b (plans and requests behind them within 1 s on named families: (1)
      full-volume quarters, (2) R1/R2 chains up to 300 deployments x 99 versions, (3) R3 dense
      random graphs: `review/REVIEW-3-2-shapes.js` random with DEPS=300 VERSIONS=100 REQS=10
      WIDTH=5|20|50 RANDRUN=1 ADVS=600, (4) other random within-limit worlds) and AC-3.16c
      (rule 4 stays exact; a timing finding on a hand-built NP-hard encoding is non-blocking
      unless it is in a 3.16b family or not forced by the combinatorics, e.g. linear in
      deployments). At each re-review: rerun families (2) and (3), both policies, slots
      1,000/30/5, plus a few random seeds; check no cap answers "no set" when one exists.
- [ ] Ruling 2026-12-18 (PLAN.md at 6d1d531): AC-3.16b's 1 s applies to the default
      (weighted) policy on families (1)-(4) and to the starting policy (baseline) on family
      (1) only; baseline timings on families (2)-(4) are non-blocking notes. The baseline must
      stay exact to the spec (fewest-upgrade set, no branch budget): a budget or cap in the
      baseline set search is a blocking AC-3.15 finding.

## D. Starting policy (AC-3.15; A24)
- [ ] Env var selects baseline vs improved; default improved; documented in RUN.md.
- [ ] Baseline = AC-2.35 walk (rank once per plan as §14) plus: an upgrade added only when rule 3
      allows adding it to the current plan; version = oldest closing version that rule 3
      allows; exposure with none passed over; after a walk that added something, walk again;
      after a walk that added nothing, first listed exposure that some rule-3 set closes ->
      add a set with the fewest upgrades, walk again; stop only when a walk adds nothing and
      no listed exposure has a closing set (A24 as ruled at 0c82279).
- [ ] Slots never stop the policy by themselves: an upgrade or set is added whenever the plan
      stays within `slots` slots; an upgrade sharing an existing wren/heron/crane slot costs 0
      and is still added to a full plan. A `plan.length >= slots` / "slots used" early exit is
      a blocking finding (AC-3.15, A24).
- [ ] Exposures whose (deployment, package) already have an upgrade skipped on a walk (A24).
- [ ] Terminates: each repeat walk adds >= 1 upgrade, bounded by (deployment, package) pairs
      (holds without a slot-count stop, since each pair is upgraded at most once).

## E. Reading the past (AC-3.8..AC-3.12; A19..A21)
- [ ] `as_of` parse shared by `GET /exposures`, `GET /summary`, `GET /deployments/{id}`; same
      integer syntax as `limit` (decimal digits). 422 for: non-integer text, `-1`, empty,
      `1.0`, `+1`, above highest accepted day, below the import floor. Duplicate `as_of`
      handled as duplicate `limit` is.
- [ ] Order: `/exposures` -> after `limit`/`after`, before the `deployment_id` 404 (A20, same
      slot as `ecosystem`); `/deployments/{id}` -> path 404 first; 401/403 always first.
      `/summary` ops only, unchanged.
- [ ] Without `as_of`: behaviour identical to stage 2 plus `via` (AC-3.12).
- [ ] `as_of=d` reconstructs **end of day d**: every request with `day <= d` included (incl. all
      of day d), nothing later. Gap days (no request on d) answered from the last earlier day.
      `as_of=0` right after reset: deployments unscanned, no exposures.
- [ ] Exposures at d: opened <= d and not closed by a scan <= d; closed later -> shown; opened
      later -> not shown; closed and reopened -> the instance open at d with **its**
      opened_day/fix_by (history per instance, not one record per (deployment, advisory)).
      `version` as the scan of that time wrote it (text, AC-2.16). `via` as of d: graph from
      packages at d and **releases with day <= d** only (a release published later must not
      change a past `via`). `exploited` = exploited_day <= d (not "has an exploited_day
      now"); `overdue` = d > fix_by.
- [ ] Advisories published after d contribute nothing at d; an advisory published on d after
      the day's scan opens its exposures at d.
- [ ] Filters/paging with `as_of`: order, team scoping, `deployment_id`, `ecosystem`, `limit`,
      `after`, `has_more` exactly as without it, on the as-of list.
- [ ] Summary at d: `day` = d; counts and `risk` from the as-of exposures; weight uses
      criticality as of d (change history), exploited as of d, overdue as of d (§11).
- [ ] Deployment at d: criticality and windows from changes with day <= d; packages and
      `last_scan_day` from the latest scan <= d; `[]` / null when none; package order AC-2.4;
      version text as that scan wrote it. Access rules unchanged.
- [ ] Immutability (AC-3.12): `as_of=d < highest` never changes afterwards. Check nothing
      mutates history in place (e.g. an exposure object shared between "current" and history
      and edited on close; criticality stored as a single mutable value read for past days).
- [ ] `as_of = highest` equals the no-`as_of` answer (same exposures, counts, `day`).
- [ ] Cost (AC-3.16): a read of any day 0..180 at full volume within 1 s with 50 in flight.
      Replaying the journal per read, or copying the whole fleet per day (180 x full exposure
      set, memory vs 3 GiB), is a risk to time; interval records (open/close day) or per-day
      deltas are expected. Name the structure and its per-read cost in the review.

## F. Import, export, durability (AC-3.13, AC-3.14, AC-3.17; A21)
- [ ] New export version (3) with its own checksum domain; v1, v2, v3 all accepted; anything
      else, edited entries or wrong checksum -> 422 and nothing changes (AC-2.26).
- [ ] Stage-2 document (`stage-2/` at `stage-2-pass`): 204; every ecosystem kept; releases
      `requires: []`; teams, deployments, tokens incl. ever-held, releases, yanks, freezes,
      advisories, scans, changes, exposures with opened_day/fix_by, plans, highest day kept.
- [ ] §12 repeat of a stage-2 request returns the **stage-2 bytes**: a release answer without
      `requires`, refusals with stage-2 message text. Replay re-runs every request with
      stage-3 code, so stage-2 entries need a marker (like `s1`) and a view that strips what
      stage 3 added; any changed error message text on a stored refusal (409 already_released,
      stale_time, unknown_release, ...) breaks byte-equality.
- [ ] Chained document: stage-1 export -> stage-2 import -> stage-2 export -> stage-3 import:
      stage-1 repeats still answer stage-1 bytes (no `ecosystem`, no `requires`).
- [ ] Plans in imported documents replayed from recorded upgrades, never re-planned under rules
      3/4 (would change plan bodies and state).
- [ ] Import floor: after a stage-2 (and stage-1, A21) import, `as_of` < highest day the
      document records -> 422; `as_of` = floor answers the imported state (plus later requests
      on that day). The floor is part of state: survives `docker kill` + start, and a
      stage-3 export/import round trip (days below it keep answering 422, "every day
      0..highest answers as before the export"). Reset clears it; a later import replaces it.
- [ ] Stage-3 round trip: `requires`, `via` and every `as_of` day 0..highest answer as before.
- [ ] Durability: history and floor derive from the journal (or are fsynced with it before the
      response); no history kept only in memory. After SIGKILL every `as_of` read answers as
      before; §12 repeats of releases with `requires` return the first body.
- [ ] Startup replay and import at full volume with history building and `via` still within
      10 s (import) and a sane restart time (NB unless it breaks AC-1.10/1.11 checks).

## G. Concurrency (AC-3.18)
- [ ] No `await` between reading and writing state in the mutation path (Node single thread):
      a plan under the new search must not yield mid-plan; `as_of` reads must not see a
      half-applied mutation. Same Idempotency-Key in flight -> one effect.
- [ ] A long plan search blocks the loop: with 50 in flight, every queued request still within
      1 s (ties to C, cost of the search).

## H. Tests (blocking: an AC with no test, or a test that cannot fail)
- [ ] Tests for: AC-3.1 each 422 case and acceptance; AC-3.2 record + repeat; AC-3.3 same-version
      lookup and non-run requirement; AC-3.4 multi-hop, cycle (`[]`), two tops, cross-ecosystem
      same name, via change after scan and after release; AC-3.5 (a) and (b) incl. requirement
      from a non-upgraded package; AC-3.6 spec example 3 and 2 slots, set needing the requirer
      moved, set using slot sharing; AC-3.8 every 422 and error order; AC-3.9 closed-later,
      opened-later, reopened, exploited later, overdue at d, via at d vs later release;
      AC-3.10; AC-3.11 criticality/windows/scan at d, none -> null; AC-3.12 immutability;
      AC-3.13 stage-2 fixture import (real `stage-2-pass` export) incl. byte-equal repeat and
      floor; AC-3.14 round trip + edited doc 422; AC-3.15 both policies legal; AC-3.17
      restart keeps history and floor.
- [ ] Assertions compare values (not only status codes); fixtures not tuned to one input.
- [ ] No special-casing of names or values from the spec example (`api`, `worker`, `libz`,
      `1.1.0`) or simulator profiles (`lib-...`, bundle shapes) in product code.

## I. General
- [ ] No runtime network calls; no new dependencies without need; no secrets or tokens in code,
      tests, docs, fixtures (fixture tokens are synthetic test values, as before).
- [ ] Dashboard (AC-2.27..2.34) unchanged and still reads current fleet; extra `via` field does
      not break it. Spec adds no UI in stage 3: quick phone + desktop screenshot of the
      dashboard only if the machine is free, to confirm no regression.
- [ ] (NB) Naming, function length, duplication between baseline and improved planners'
      rule-3 checks (should share one checker), comments on the search's completeness argument.
