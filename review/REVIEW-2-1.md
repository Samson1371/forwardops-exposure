# Review - stage 2, attempt 1

Commit: b4916bae4ab8377851b6b06e39c97f64cea43543 (`stage-2/`; HEAD 63cb79c has the same `stage-2/`)
Diff read: `stage-1-pass`..b4916ba, `stage-2/` (25 files, +4318). `stage-1/` is unchanged
(`git diff --stat stage-1-pass b4916ba -- stage-1/` is empty), and there is no nested `.git` in `stage-2/`.
Read against review/CHECKLIST-2.md, AC-2.1..AC-2.38 (PLAN.md @ ab1b7f8, AC-2.9 as corrected),
A10..A17, and the stage-1 ACs that carry over.

**Verdict: REVIEW CHANGES** (1 blocking item).

## Blocking

### R1 `stage-2/src/dashboard.js:263` - an empty token never shows `dashboard-error`; after a successful open the fleet stays visible (AC-2.29, AC-2.33; A14)

The token input has `required`. In Chromium, clicking `dashboard-open` (type `submit`) with an
empty input runs the browser's own form validation, which shows "Please fill out this field." and
cancels the submit. The handler at `dashboard.js:217-225` never runs, so its
`showError('Enter the ops token ...')` branch is dead.

- Before any open: an empty token plus Open leaves `dashboard-error` hidden (`error_visible: False`).
- After a successful ops open: clearing the token and clicking Open leaves `dashboard-error` hidden
  and every `summary-*` and `exposure-*` element visible (`shots-2-1/s2-desktop-6-empty-after-success.png`,
  `s2-phone-6-...`).

This breaks:
- AC-2.29: "Token not the ops token (unknown, empty, team/feed/scanner) → dashboard-error visible
  with a message and no summary-* or exposure-* shown, also after an earlier successful open."
- A14: "dashboard error for empty, unknown and any non-ops token".
- Spec, Dashboard: "`dashboard-error` | Visible, with a message, when the token is not the ops
  token. No part of the fleet is shown with it."

The fix is the Developer's. Directions: drop `required`, or validate in a click handler, so that the
existing empty-token branch runs and hides the fleet. Add a behavioural test that fails on today's
code (see N3).

Evidence: `review/shots-2-1/ui_check.py` (Playwright Chromium, 390x844 and 1440x900, against
b4916ba run locally with `node src/server.js` on port 8095). Output lines:
```
phone empty token before open: {'error_visible': False, 'error_text': '', 'fleet_visible': []}
phone empty token after success: {'error_visible': False, 'error_text': '', 'fleet_visible': ['summary-day', ..., 'exposure-d1/A2-state']}
desktop empty token after success: {'error_visible': False, ... same}
```

## Checked and found correct

- **Ecosystems (AC-2.1..2.5).**
  - `expectEcosystem` (`validate.js:100`) defaults to `plain` and refuses any other value, `null`
    included. `isEcosystem` uses `hasOwnProperty`, so `__proto__` and `constructor` are refused.
  - All maps and the policy cache key on `packageKey(ecosystem, name)` (`state.js:21`).
  - The scan duplicate check uses the pair.
  - `ecosystem` appears on release, advisory, deployment packages, exposure, plan upgrade and yank.
  - Packages are sorted by ecosystem, then name (`state.js:222`). The live output shows the order
    crane, heron, plain.
  - The `/exposures` filter is applied before the `limit` check, so `has_more` is exact. `ecosystem=`
    gives 422, and A17's order holds: `parseExposureQuery` runs before the `deployment_id` lookup.
- **Versions (AC-2.6..2.13).** `versions.js` was checked against every order and syntax table in
  CHECKLIST-2 §B and §C with `ord.js`, run on the extracted b4916ba; there were zero mismatches.
  - wren: a numeric identifier is newer than an alphanumeric one (`compareWrenIdentifiers`,
    `versions.js:72`), as the corrected AC-2.9 requires.
  - heron: release padding and suffix ranks.
  - crane: run splitting, `~` < end < letters < `.` < `+`, and the 10-digit-run refusal.
  - The 64-character limit is checked before any regex. None of the regexes has nested ambiguous
    quantifiers; a pathological 64-character wren string parses 20,000 times in 24 ms.
- **Same version (AC-2.14..2.16).**
  - `findRelease` uses a binary search with the comparator (`state.js:89`). Live: heron `2.0.0`
    after `2.0` gives 409 already_released, and a yank of `2.0.0` answers `"2.0"`.
  - Ranges are checked in the advisory's ecosystem.
  - Texts are kept as written, and the scan's continuing-exposure branch is unchanged.
- **Plans (AC-2.17..2.20).**
  - `PlanBuilder.cost` (`policy.js:111`) is 0 only for a shared ecosystem and a version index
    already on the plan.
  - Rule 3: `isPlannable` checks windows and every freeze, inclusive. Both policies skip yanked
    releases. There is one upgrade per (deployment, package).
  - Rule 4, weighted: if slots remain, `joinTakenGroups(false)` then `takeGroups(false)` assign
    every pair that has a closing option.
  - Rule 4, baseline: while `used < slots`, every listed exposure gets its oldest closer.
- **Starting policy (AC-2.35).**
  - `baselinePlan` lists the in-window, not-frozen exposures that some non-yanked newer release
    closes, ranks them by weight, then `deployment_id`, then `advisory_id`, and walks the whole list.
  - `baselineTarget` takes the oldest closer while a slot is free; otherwise it takes the oldest
    closer already on the plan, at cost 0, or passes the exposure over. The version is the release
    text. RUN.md documents `EXPOSURE_POLICY=baseline`.
- **Yanks and freezes (AC-2.21..2.24).**
  - Roles: feed for yanks, team or ops for freezes.
  - Validation: `from >= day` and `until >= from` with strict integers.
  - 404 for an unknown or other team's deployment comes in `apply`, after stale_time (A12).
    409 unknown_release and already_yanked match by same version.
  - The cache stamp now includes the yank count (`state.js releaseStamp`, `policy.js:61`).
  - Both routes go through `MUTATIONS` and `runMutation`, so they get the journal, idempotency and
    group commit (AC-2.37, AC-2.38, synchronous apply).
- **Stage-1 import (AC-2.25, 2.26).** I ran frozen `stage-1/` at `stage-1-pass` locally (port 8096)
  and sent 9 keyed requests:
  - 201s, 409 already_released, 409 unknown_release, a plan and 409 stale_time;
  - an advisory and a token change.

  I exported, imported into b4916ba (204), and repeated all 9 requests:
  - every reply was byte-equal (`cmp`) to stage 1;
  - after a `taskkill /F` and restart of stage 2, still byte-equal;
  - after a stage-2 export (`version: 2`), a reset and a re-import, still byte-equal.

  A post-import request carries `ecosystem`. A stage-1 key sent with `"ecosystem":"plain"` added
  gives 409 idempotency_key_reuse (A16). An edited stage-1 document gives 422.

  How it works: the `s1` flag on entries is kept through `journal.rewrite` and the v2 export, and
  `stageOneView` strips only `ecosystem`, which leaves key order unchanged.
- **Dashboard, other states (AC-2.27, 2.28, 2.30..2.34).**
  - Served without a token as `text/html`.
  - No request goes to any other host; the foreign-request list is empty at both sizes.
  - Unknown, team and feed tokens show the error with no fleet, including after a success.
    This is right even though `/exposures` gives 200 to a team token, because any 401 or 403 is
    treated as denied.
  - Summary fields are plain integers. Rows are the only children of `exposures`.
  - `-package` shows `heron libz`, and `-state` follows exploited > overdue > open.
  - The filter works for `heron`, `wren` (empty) and `""`, and "all" leaves the parameter out.
  - Refresh shows new data and keeps the filter. A sequence guard stops stale responses.
  - Rendering uses `textContent`.
- Own tests: `node --test test/*.test.js` on the extracted b4916ba gives 51 pass, 0 fail.

## Non-blocking

- **N1 Console.** In the error state the browser console logs "Failed to load resource: ... 401/403"
  (`dashboard.js:116`). That is Chromium logging the API's intended refusal, not a script error;
  there is no `pageerror`. Optional: call `/summary` first, and skip `/exposures` when it is refused,
  to halve the noise.
- **N2 Phone layout.** At 390 px the exposures table scrolls sideways, and Version, Fix by and State
  are off-screen until you scroll (`shots-2-1/s2-phone-4-open.png`). It works, but for presentation,
  below 560 px either stack each row as a two-column card, or hide the Deployment and Advisory
  columns. The row testid already carries both ids.
- **N3 `stage-2/test/dashboard.test.js`.** This only checks the static HTML. No test exercises open,
  error (including the empty token), filter or refresh behaviour, which is why R1 got through. Add a
  DOM-level test with the fix.
- **N4 `stage-2/src/app.js validateFreeze`.** A body `deployment_id` that does not match the id
  pattern gives 422. A12 says an unknown id is 404. This is consistent with stage-1 body ids
  (`validateToken` → `expectId(team_id)` → 422), and the shipped and own checks agreed in stage 1,
  so this is a note only, unless the Lead rules otherwise.
- **N5 `stage-2/src/policy.js:15`.** `PLANNABLE_SEARCH_DAYS = 60` caps the weighted look-ahead for a
  deployment that is frozen for more than 60 days. This affects only the value estimate, not
  legality.

## Screenshots

`review/shots-2-1/`, at phone (390x844) and desktop (1440x900):
1. initial
2. empty token (no error shown: R1)
3. team-token error
4. opened
5. empty filter
6. empty token after success (fleet still shown: R1)
