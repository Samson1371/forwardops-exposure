# Prep review - stage 4, tuning round 1 (Developer's candidate)

Verdict: no blocking items; 3 non-blocking notes.
Candidate: `C:\Users\bradl\band\band-work\tmp-dev\tune` = `stage-4/` at 20d89b2 plus a
working-tree diff: `RUN.md` +7, `src/policy.js` +84/-3, new `test/unreported-upgrades.test.js`
(6 tests). Read-only review; no container, no world_4 sweep. In-process node only, with
ephemeral-port test services.

## What changes
- Two new valuation shares, used only in `Planning.values` (`policy.js` ~471). An upgrade of
  `key` planned in the last 14 days on a deployment with no scan dated after that plan is
  valued at 0.2 (`unconfirmedUpgrades`). So is every upgrade of a team whose latest plan in
  the last 4 days upgraded ≥ 2 of its deployments with none scanned since (`idleTeams`).
- `scaledValues` returns a new object with `value` scaled. The cached `packageValues` result is
  not mutated, and `covering` is untouched.

## Checks
- **Rule 3 (AC-3.5).** Unaffected: the discount changes only `value`. Which upgrades are
  allowed (`singleChoices`, sets, `holdsAdding`) is computed exactly as before.
- **Rule 4 (AC-3.6 / AC-4.18).** `weightedPlan` still ends with `fillRuleFour`, which uses
  `state.weight`, not `values`. So slots left after the choosers still go to a closing set
  whatever the discount. Scaling by 0.2 keeps every value's sign, so no candidate flips
  between gain and loss.
  Probe: 3 deployments exposed to A1 on `p`; a day-0 plan upgrades all three and none reports.
  On days 1-3 every upgrade is both unconfirmed and team-idle, yet each `slots: 3` plan still
  upgrades all three (weighted and baseline). Rule 4 is kept.
- **Baseline (AC-4.21).** `baselinePlan` (`policy.js` 527) never calls `Planning.values`; its
  code and `Preparation` are byte-unchanged. The new test `baseline: plans by weight whatever
  went unreported` passes.
- **Cache keys.** `sharedValues` lives in `Planning`, so it is per plan, and its key now
  includes `share`. Deployments sharing a key but differing in share get different entries.
  The cross-plan cache (`packageMatrix`, `keptRequirements`, `Preparation`) holds no values.
  Replay uses recorded upgrades (`entry.u`), so journals and imports are unaffected.
- **Cost (AC-4.22).** Both helpers run lazily once per plan. Each reads at most 14 (or 4)
  plans × their upgrades, at most 1,000 each: microseconds to a few ms. Reads and other
  requests pay nothing.
- **Determinism.** Inputs are `state.plans`, `dep.last_scan_day` and `day`, all journalled.
- **Tests.** `node --test test/unreported-upgrades.test.js test/plans.test.js
  test/slots.test.js test/acceptances.test.js` → 28/28 pass. LF line endings in all three
  changed files.

## Blocking
none

## Non-blocking
- N1 `src/policy.js` `unconfirmedUpgrades`/`idleTeams`: a scan counts as confirming only when
  dated strictly after the plan's day (`last_scan_day > planned`). Two kinds of scan do not
  count: a same-day scan accepted after the plan, and a late scan dated on or before the plan
  day. If that is intended, say so in a comment.
- N2 `src/policy.js` constants `UNCONFIRMED_VALUE_SHARE`, `UNCONFIRMED_DAYS`, `TEAM_IDLE_DAYS`,
  `TEAM_IDLE_EVIDENCE`: tuned on seeds 101-103. Confirm the score on fresh seeds (OBJ-4.1 rule),
  not only on the seeds they were tuned on.
- N3 `RUN.md` +7: clear. Git warns "LF will be replaced by CRLF" in that working copy
  (`core.autocrlf`). Check that the copy into `stage-4/` stays LF.
