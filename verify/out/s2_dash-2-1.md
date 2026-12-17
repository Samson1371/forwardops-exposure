# s2_dash.py results

base http://127.0.0.1:18080  rows {'PASS': 32, 'FAIL': 1, 'NOTE': 0}

## Verdict per AC

| AC | Result |
|---|---|
| AC-2.27 | PASS |
| AC-2.28 | PASS |
| AC-2.29 | FAIL |
| AC-2.30 | PASS |
| AC-2.31 | PASS |
| AC-2.32 | PASS |
| AC-2.33 | PASS |
| AC-2.34 | PASS |

## All checks

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-2.27 | GET /dashboard without token -> 200 HTML | PASS | 200 html | 200 <!doctype html> <html lang="en"> <head> <meta charset="utf-8"> <meta name="viewport" content="width=device-width, in |
| AC-2.27 | GET /dashboard with an unknown token still 200 (needs no token) | PASS | 200 | 200 <!doctype html> <html lang="en"> <head> <meta charset="utf-8"> <meta name="v |
| AC-2.27 | the page requested only its own origin (32 requests) | PASS | none foreign | [] |
| AC-2.28 | dashboard-token present as INPUT | PASS | 1 INPUT | 1 INPUT |
| AC-2.28 | dashboard-open present | PASS | 1  | 1 BUTTON |
| AC-2.28 | dashboard-refresh present | PASS | 1  | 1 BUTTON |
| AC-2.28 | dashboard-token is a text input | PASS | text | text |
| AC-2.28 | open and refresh are buttons | PASS | button | ['BUTTON:submit', 'BUTTON:button'] |
| AC-2.28 | refresh keeps the token and the ecosystem filter | PASS | ('ops token', 'heron') | (True, 'heron') |
| AC-2.29 | before open: dashboard-error absent or hidden | PASS | hidden | False |
| AC-2.29 | empty token: dashboard-error visible with a message, no fleet shown | FAIL | error, no fleet | (False, []) |
| AC-2.29 | unknown token: dashboard-error visible with a message, no fleet shown | PASS | error, no fleet | (True, []) |
| AC-2.29 | team t1 token: dashboard-error visible with a message, no fleet shown | PASS | error, no fleet | (True, []) |
| AC-2.29 | feed token: dashboard-error visible with a message, no fleet shown | PASS | error, no fleet | (True, []) |
| AC-2.29 | scanner token: dashboard-error visible with a message, no fleet shown | PASS | error, no fleet | (True, []) |
| AC-2.29 | ops open: dashboard-error absent or hidden | PASS | hidden | False |
| AC-2.29 | team token after a successful open: error visible, no fleet left visible | PASS | error, no fleet | (True, []) |
| AC-2.29 | empty token after a successful open: error, no fleet | PASS | error, no fleet | (True, []) |
| AC-2.29 | ops again: fleet shown, error hidden | PASS | fleet |  |
| AC-2.30 | ops open: five summary fields as plain integers == GET /summary | PASS | equal |  |
| AC-2.31 | exposures-ecosystem present as SELECT | PASS | 1 SELECT | 1 SELECT |
| AC-2.31 | select has exactly five options: '', plain, wren, heron, crane | PASS | ['', 'plain', 'wren', 'heron', 'crane'] | ['', 'plain', 'wren', 'heron', 'crane'] |
| AC-2.31 | choose heron: rows == GET /exposures?ecosystem=heron (first 50) | PASS | equal |  |
| AC-2.31 | choose plain: rows == GET /exposures?ecosystem=plain (first 50) | PASS | equal |  |
| AC-2.31 | choose wren: rows == GET /exposures?ecosystem=wren (first 50) | PASS | equal |  |
| AC-2.31 | choose crane: rows == GET /exposures?ecosystem=crane (first 50) | PASS | equal |  |
| AC-2.31 | choose every ecosystem: rows == GET /exposures?ecosystem= (first 50) | PASS | equal |  |
| AC-2.32 | ops open: rows == first 50 of GET /exposures, in order, with fields (1.8s) | PASS | equal |  |
| AC-2.32 | fixture has more than 50 exposures (221) so the 50 cap is exercised | PASS | > 50 | 221 |
| AC-2.33 | before open: no summary-* or exposure-* visible | PASS | none | [] |
| AC-2.33 | fresh page after earlier opens: nothing visible before open | PASS | none | [] |
| AC-2.34 | refresh after changes: heron rows and summary == service now | PASS | equal |  |
| AC-2.34 | filter change after a change: crane rows == service now | PASS | equal |  |

## Requests the page made

- http://127.0.0.1:18080/dashboard
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=heron
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=plain
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=wren
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=crane
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=heron
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=heron
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=crane
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=crane
- http://127.0.0.1:18080/summary
- http://127.0.0.1:18080/exposures?limit=50&ecosystem=crane
- http://127.0.0.1:18080/dashboard
