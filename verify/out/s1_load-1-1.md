# s1_load.py results

seed 11, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-1.2 | state == model at volume (6 comparisons) | PASS | equal | [] |
| AC-1.3 | 177 plans at volume: legal | PASS | no violation | [] |
| AC-1.4 | 177 plans at volume: full | PASS | no violation | [] |
| AC-1.9 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 1.5349510670057498 |
| AC-1.10 | volume reached | PASS |  | 3000 releases, 600 advisories, 300 deployments x 30 packages, 180 days, 177 plans, 9034 open exposures at the end |
| AC-1.10 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-1.10 | GET /_test/export: n=3 median 432.5 p95 437.5 max 437.5 ms | PASS | < 1000 ms | 437.5 |
| AC-1.10 | GET /advisories/{id}: n=1970 median 1.1 p95 13.1 max 38.7 ms | PASS | < 1000 ms | 38.7 |
| AC-1.10 | GET /deployments/{id}: n=1070 median 1.2 p95 17.6 max 47.9 ms | PASS | < 1000 ms | 47.9 |
| AC-1.10 | GET /exposures: n=628 median 10.2 p95 29.8 max 44.1 ms | PASS | < 1000 ms | 44.1 |
| AC-1.10 | GET /health: n=2 median 26.7 p95 26.7 max 26.7 ms | PASS | < 1000 ms | 26.7 |
| AC-1.10 | GET /summary: n=179 median 15.2 p95 32.6 max 41.0 ms | PASS | < 1000 ms | 41.0 |
| AC-1.10 | POST /_test/import: n=1 median 1415.4 p95 1415.4 max 1415.4 ms | PASS | < 10000 ms | 1415.4 |
| AC-1.10 | POST /_test/reset: n=3 median 16.3 p95 16.4 max 16.4 ms | PASS | < 10000 ms | 16.4 |
| AC-1.10 | POST /advisories: n=600 median 238.5 p95 347.6 max 392.8 ms | PASS | < 1000 ms | 392.8 |
| AC-1.10 | POST /advisories/{id}/exploited: n=44 median 5.3 p95 6.3 max 38.9 ms | PASS | < 1000 ms | 38.9 |
| AC-1.10 | POST /deployments/{id}/changes: n=29 median 5.3 p95 6.7 max 9.5 ms | PASS | < 1000 ms | 9.5 |
| AC-1.10 | POST /deployments/{id}/scans: n=6728 median 78.7 p95 289.4 max 489.6 ms | PASS | < 1000 ms | 489.6 |
| AC-1.10 | POST /plans: n=178 median 8.0 p95 19.8 max 57.0 ms | PASS | < 1000 ms | 57.0 |
| AC-1.10 | POST /releases: n=3000 median 232.5 p95 362.0 max 425.1 ms | PASS | < 1000 ms | 425.1 |
| AC-1.11 | state after SIGKILL restart at volume unchanged | PASS | equal |  |
| AC-1.11 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-1.20 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 10 ms |
| AC-1.22 | team views at volume == own exposures | PASS | equal | [] |
| AC-1.32 | full walk limit 100 at volume (9034 exposures, 0.2s total) | PASS | equal |  |
| AC-1.38 | export at volume within 1 s (max of 3) | PASS | <1000 ms | [437, 410, 432] ms, 10499576 bytes |
| AC-1.38 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 1415 ms |
| AC-1.38 | state after import at volume == exporter | PASS | equal |  |
