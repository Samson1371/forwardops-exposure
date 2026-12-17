# s1_load.py results

seed 11, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-1.2 | state == model at volume (6 comparisons) | PASS | equal | [] |
| AC-1.3 | 177 plans at volume: legal | PASS | no violation | [] |
| AC-1.4 | 177 plans at volume: full | PASS | no violation | [] |
| AC-1.9 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 1.5280120359966531 |
| AC-1.10 | volume reached | PASS |  | 3000 releases, 600 advisories, 300 deployments x 30 packages, 180 days, 177 plans, 9034 open exposures at the end |
| AC-1.10 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-1.10 | GET /_test/export: n=3 median 441.5 p95 453.8 max 453.8 ms | PASS | < 1000 ms | 453.8 |
| AC-1.10 | GET /advisories/{id}: n=1970 median 1.2 p95 13.3 max 42.0 ms | PASS | < 1000 ms | 42.0 |
| AC-1.10 | GET /deployments/{id}: n=1070 median 1.2 p95 17.6 max 87.4 ms | PASS | < 1000 ms | 87.4 |
| AC-1.10 | GET /exposures: n=628 median 9.0 p95 29.4 max 44.0 ms | PASS | < 1000 ms | 44.0 |
| AC-1.10 | GET /health: n=2 median 19.6 p95 19.6 max 19.6 ms | PASS | < 1000 ms | 19.6 |
| AC-1.10 | GET /summary: n=179 median 14.9 p95 28.6 max 40.5 ms | PASS | < 1000 ms | 40.5 |
| AC-1.10 | POST /_test/import: n=1 median 1606.2 p95 1606.2 max 1606.2 ms | PASS | < 10000 ms | 1606.2 |
| AC-1.10 | POST /_test/reset: n=3 median 17.3 p95 21.8 max 21.8 ms | PASS | < 10000 ms | 21.8 |
| AC-1.10 | POST /advisories: n=600 median 277.9 p95 406.7 max 451.3 ms | PASS | < 1000 ms | 451.3 |
| AC-1.10 | POST /advisories/{id}/exploited: n=44 median 5.4 p95 9.0 max 11.6 ms | PASS | < 1000 ms | 11.6 |
| AC-1.10 | POST /deployments/{id}/changes: n=29 median 5.5 p95 9.5 max 10.8 ms | PASS | < 1000 ms | 10.8 |
| AC-1.10 | POST /deployments/{id}/scans: n=6728 median 79.1 p95 282.2 max 522.7 ms | PASS | < 1000 ms | 522.7 |
| AC-1.10 | POST /plans: n=178 median 8.3 p95 17.3 max 53.1 ms | PASS | < 1000 ms | 53.1 |
| AC-1.10 | POST /releases: n=3000 median 236.4 p95 347.7 max 384.5 ms | PASS | < 1000 ms | 384.5 |
| AC-1.11 | state after SIGKILL restart at volume unchanged | PASS | equal |  |
| AC-1.11 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-1.20 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 10 ms |
| AC-1.22 | team views at volume == own exposures | PASS | equal | [] |
| AC-1.32 | full walk limit 100 at volume (9034 exposures, 0.2s total) | PASS | equal |  |
| AC-1.38 | export at volume within 1 s (max of 3) | PASS | <1000 ms | [454, 441, 430] ms, 10499576 bytes |
| AC-1.38 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 1606 ms |
| AC-1.38 | state after import at volume == exporter | PASS | equal |  |
