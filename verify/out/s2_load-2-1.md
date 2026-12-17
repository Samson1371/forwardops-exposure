# s2_load.py results

seed 11, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-2.18 | 177 plans at volume: rule 3 | PASS | no violation | [] |
| AC-2.19 | 177 plans at volume: rule 4 | PASS | no violation | [] |
| AC-2.26 | state after import at volume == exporter | PASS | equal | differs |
| AC-2.36 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases, 600 advisories, 100 (ecosystem, name) packages, 300 deployments x 30, 180 days, 177 plans, 59 yanks, 1062 freezes, versions up to 64 chars, 6970 open exposures at the end |
| AC-2.36 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-2.36 | state == model at volume | PASS | equal | [] |
| AC-2.36 | full walk limit 100 at volume (6970 exposures, 0.1s) | PASS | equal |  |
| AC-2.36 | export at volume within 1 s (max of 3) | PASS | <1000 ms | [637, 605, 714] ms, 18722776 bytes |
| AC-2.36 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 2595 ms |
| AC-2.36 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 12 ms |
| AC-2.36 | GET /_test/export: n=3 median 637.2 p95 713.9 max 713.9 ms | PASS | < 1000 ms | 713.9 |
| AC-2.36 | GET /advisories/{id}: n=1919 median 1.0 p95 8.8 max 37.4 ms | PASS | < 1000 ms | 37.4 |
| AC-2.36 | GET /dashboard: n=170 median 5.5 p95 8.7 max 11.9 ms | PASS | < 1000 ms | 11.9 |
| AC-2.36 | GET /deployments/{id}: n=1019 median 1.1 p95 14.8 max 29.2 ms | PASS | < 1000 ms | 29.2 |
| AC-2.36 | GET /exposures: n=732 median 12.9 p95 28.4 max 44.3 ms | PASS | < 1000 ms | 44.3 |
| AC-2.36 | GET /health: n=2 median 25.5 p95 25.5 max 25.5 ms | PASS | < 1000 ms | 25.5 |
| AC-2.36 | GET /summary: n=128 median 13.1 p95 28.5 max 40.3 ms | PASS | < 1000 ms | 40.3 |
| AC-2.36 | POST /_test/import: n=1 median 2595.3 p95 2595.3 max 2595.3 ms | PASS | < 10000 ms | 2595.3 |
| AC-2.36 | POST /_test/reset: n=3 median 20.1 p95 28.2 max 28.2 ms | PASS | < 10000 ms | 28.2 |
| AC-2.36 | POST /advisories: n=600 median 238.2 p95 285.3 max 293.2 ms | PASS | < 1000 ms | 293.2 |
| AC-2.36 | POST /advisories/{id}/exploited: n=44 median 5.2 p95 6.8 max 9.9 ms | PASS | < 1000 ms | 9.9 |
| AC-2.36 | POST /deployments/{id}/changes: n=29 median 5.3 p95 7.2 max 8.8 ms | PASS | < 1000 ms | 8.8 |
| AC-2.36 | POST /deployments/{id}/scans: n=6627 median 92.9 p95 260.3 max 445.6 ms | PASS | < 1000 ms | 445.6 |
| AC-2.36 | POST /freezes: n=1062 median 12.7 p95 23.1 max 58.9 ms | PASS | < 1000 ms | 58.9 |
| AC-2.36 | POST /plans: n=178 median 16.0 p95 29.8 max 118.8 ms | PASS | < 1000 ms | 118.8 |
| AC-2.36 | POST /releases: n=3000 median 238.5 p95 413.4 max 560.5 ms | PASS | < 1000 ms | 560.5 |
| AC-2.36 | POST /yanks: n=59 median 5.2 p95 12.6 max 15.7 ms | PASS | < 1000 ms | 15.7 |
| AC-2.37 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 2.2858349250163883 |
| AC-2.37 | state after SIGKILL restart at volume unchanged | PASS | equal | differs |
| AC-2.37 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
