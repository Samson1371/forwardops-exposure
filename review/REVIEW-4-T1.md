# Review - stage 4, tuning round 1

Verdict: **REVIEW OK** (0 blocking, 1 non-blocking)
Commit: 25136389e4e2a5bfdfc713e57aa4ed6657777198; base 360bdd90fa9dd07d2e2763cd9862949d97ea36a5
Diff 360bdd9..2513638: only `stage-4/` changes (`src/policy.js` +94/-3, `RUN.md` +7,
`test/unreported-upgrades.test.js` new, 7 tests). Stage-1/2/3 unchanged.
Code reading only. As ordered, no test runs while the Verifier's dense rounds and load run.
The same policy change was run in-process at the pre-review (PREP-TUNE-4-1, dba04b1), see
"Carried evidence".

## What changes

The change is in the weighted policy only, in `Planning.values` (policy.js ~477). It values an
upgrade of `key` at `UNCONFIRMED_VALUE_SHARE` (0.2) in two cases:
- a plan of the last 14 days upgraded `key` on that deployment, and no scan of it is dated after
  that plan's day (`unconfirmedUpgrades`);
- the team's latest plan in the last 4 days upgraded ≥ 2 of its deployments, and none has been
  scanned since (`idleTeams`).

`scaledValues` returns a copy with `value` scaled; `covering` and `matrix` are untouched.

The hunks are the pre-reviewed candidate's, now on 360bdd9, plus the comments asked for in
PREP-TUNE N1/N2.

## Checks

- **Rule 3 (AC-3.5).** Unaffected. Only `value` is scaled. `singleChoices`, `allowedTest`,
  set search and `holdsAdding` (which upgrades are allowed) read nothing new.
- **Rule 4 (AC-3.6 / AC-4.18).** Unaffected. `fillRuleFour` (still last in `weightedPlan`)
  ranks by `state.weight` and fills by `exactSet`; it never reads `values`. Its 360bdd9 change
  (lazy closers) is independent of this diff. Scaling by 0.2 keeps each value's sign, so no
  candidate turns from a gain into a loss. Slots rule 4 needs are still filled by
  `fillRuleFour`.
- **Baseline (AC-4.21).** No hunk touches `baselinePlan`, `Preparation`, or anything
  `baselinePlan` calls. `Planning.values` is reached only from the weighted path
  (`singleOptions`, candidate sets, `valueOf`). The new test `baseline: plans by weight
  whatever went unreported` pins it.
- **Plan cost (AC-4.22).** Both helpers run lazily, once per plan. They read at most 14 (or 4)
  plan days × their upgrades (≤ 1,000 each): a few thousand map operations. `share` adds one
  short string to each `sharedValues` key, and `scaledValues` maps one array per distinct key.
  Reads and every other request are untouched. The Developer's full-volume load shows
  POST /plans max 836 ms (360bdd9: 980); the Verifier's load decides.
- **Cache keys.** `sharedValues` is per `Planning` (per plan) and keyed with `share`, so
  deployments that agree on everything else but the share get separate entries. The cached
  `packageValues` result is never mutated. Cross-plan caches (`packageMatrix`,
  `keptRequirements`, `Preparation`) hold no values. Journal replay uses recorded upgrades
  (`entry.u`), so imports and restarts are unaffected.
- **Determinism.** Inputs are `state.plans`, `dep.last_scan_day`, `dep.team_id` and `day`, all
  journalled. Imported stage-1 plans carry `ecosystem` through `withEcosystem`, so
  `packageKey` matches.
- **PREP-TUNE notes.**
  - N1 handled: a comment at `unconfirmedUpgrades` says why only a scan dated after the plan's
    day confirms it, and a new test covers a late scan dated on or before it.
  - N2 handled: a comment on the constants says they were chosen on 101-103 and checked on
    101-110. The Verifier's fresh seeds 401-403 are the independent measure.
  - N3 handled: LF in `RUN.md`, `policy.js` and the test file (0 CR).
- **Tests.** 7 new tests: discount, confirmation by a later scan, a late or same-day scan not
  confirming, expiry after 14 days, team-idle, team-idle cleared by one report, baseline
  unchanged.

## Carried evidence (PREP-TUNE-4-1, same policy hunks on 20d89b2)

- In-process: unreported-upgrades + plans + slots + acceptances tests 28/28.
- Rule-4 probe: a day-0 plan upgrades 3 exposed deployments and none reports. On days 1-3
  every upgrade is both unconfirmed and team-idle, yet each `slots: 3` plan still closes all
  three (weighted and baseline).

## Blocking
none

## Non-blocking
- N1 `stage-4/src/policy.js` `idleTeams`: a team that ignores one plan has every deployment's
  upgrades discounted for up to 4 days, including deployments of exposures that are already
  overdue. That is a value choice, not a rule: rule 4 still fills any slots left. Only worth a
  look if OBJ-4.1 on fresh seeds shows standard-profile losses from overdue exposures of idle
  teams.
