# Review - stage 2, attempt 2

Commit: aee8174136fc6d92991f816df805e889ad869b55 (`stage-2/`)

Diff read: `b4916ba..aee8174`. The diff (`stage-2/src/dashboard.js` +15/-4 and the new
`stage-2/test/dashboard-dom.test.js`) was read against open item R1 (AC-2.29, A14) and the other
dashboard ACs (AC-2.27..AC-2.34).
- `git diff --quiet b4916ba aee8174` over `policy.js`, `app.js`, `state.js`, `versions.js`,
  `validate.js`, `journal.js` and `server.js` reports them byte-identical, so the attempt-1 findings
  for the API, versions, plans, import and policy still stand.
- `stage-1/` is unchanged.

**Verdict: REVIEW OK** (0 blocking items).

## R1 (attempt 1) - fixed

- The `required` attribute is gone from the token input, and the form has `novalidate`
  (`dashboard.js:266-270`). Clicking `dashboard-open` now always reaches the page's submit handler.
- The empty-token branch calls the new `refuseEmptyToken()` (`dashboard.js:104-108`). It:
  - bumps `sequence`, so any read still in flight is dropped when it lands;
  - re-enables the buttons;
  - calls `showError`, which hides `#fleet` (the only parent of every `summary-*` and `exposure-*`
    element), clears the rows and sets `activeToken = null`.
- Refresh with an empty input and no active token takes the same path. Refresh after a success
  keeps the active token, as AC-2.28 requires ("keeping the token").

I repeated the browser pass at 390x844 and 1440x900. It used `review/shots-2-1/ui_check.py`, the
same script as attempt 1, against aee8174 run locally on port 8095:
```
phone   empty token before open:   error_visible True, 'Enter the ops token to see the fleet.', fleet_visible []
phone   empty token after success: error_visible True, same message, fleet_visible []
desktop empty token before open:   error_visible True, same message, fleet_visible []
desktop empty token after success: error_visible True, same message, fleet_visible []
```
The unknown, team and feed token cases, team after success, the ops open, the heron/wren/"" filter,
refresh with fresh data and the kept filter all behave as in attempt 1. No request goes to any other
host at either size. Screenshots: `review/shots-2-2/` (`s2-*-2-empty-token.png`,
`s2-*-6-empty-after-success.png` show the error with no fleet).

## N3 (attempt 1) - addressed

`test/dashboard-dom.test.js` runs the served page script against an in-memory DOM with a stubbed
`fetch`. It covers:
- an empty token before open: error with a message, fleet hidden, no request sent;
- an empty token after a successful open: error shown, fleet hidden, rows cleared;
- an unknown token, then the ops token;
- `novalidate` present and no `required`.

On today's code both empty-token cases pass. Against b4916ba they would not reach the handler in
a browser. The in-memory DOM does not model native validation, which is why the test also asserts
the markup.

`node --test test/*.test.js` on the extracted aee8174 gives 55 pass, 0 fail.

## Blocking

none

## Non-blocking (carried from attempt 1, unchanged)

- **N1 `stage-2/src/dashboard.js:123`.** Error states log Chromium's "Failed to load resource
  401/403" for the API's intended refusal. There is no `pageerror`.
- **N2 `stage-2/src/dashboard.js:48`.** At 390 px the exposures table scrolls sideways, so Version,
  Fix by and State start off-screen (`shots-2-2/s2-phone-4-open.png`). For presentation, below
  560 px either stack rows as cards or hide the Deployment and Advisory columns.
- **N4 `stage-2/src/app.js validateFreeze`.** A body `deployment_id` that does not match the id
  pattern gives 422, which is consistent with stage-1 body ids.
- **N5 `stage-2/src/policy.js:15`.** The 60-day cap on the weighted look-ahead affects only the
  value estimate.
