# s3_load.py results

seed 13, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | 177 plans at volume: rule 3 incl. requirements (every upgrade) | PASS | no violation | [] |
| AC-3.6 | plans at volume: rule 4 on a sample of 1050 exposures (185 searches too large) | PASS | no violation | [] |
| AC-3.12 | 111 summary reads of past days unchanged at the end | PASS | unchanged | [] |
| AC-3.14 | after import at volume: sampled as_of days and current reads == exporter | PASS | equal | [] |
| AC-3.16 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases with 9648 requirements (max 10 each), 600 advisories, 300 deployments x 30 (75 with 30-package requirement graphs), 180 days, 177 plans, 59 yanks, 708 freezes, 1470 as_of reads, 12277 open exposures at the end |
| AC-3.16 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-3.16 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-3.16 | state and sampled past days == model at volume | PASS | equal | [] |
| AC-3.16 | full walk limit 100 as_of 90 at volume (14406 exposures, 6.4s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [179, 186, 111] ms, 17817271 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 6919 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 12 ms |
| AC-3.16 | GET /_test/export: n=3 median 178.9 p95 186.2 max 186.2 ms | PASS | < 1000 ms | 186.2 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.7 p95 4.4 max 358.7 ms | PASS | < 1000 ms | 358.7 |
| AC-3.16 | GET /exposures: n=2096 median 31.9 p95 161.2 max 340.8 ms | PASS | < 1000 ms | 340.8 |
| AC-3.16 | GET /health: n=2 median 13.7 p95 13.7 max 13.7 ms | PASS | < 1000 ms | 13.7 |
| AC-3.16 | GET /summary: n=456 median 54.9 p95 187.0 max 349.5 ms | PASS | < 1000 ms | 349.5 |
| AC-3.16 | POST /_test/import: n=1 median 6919.3 p95 6919.3 max 6919.3 ms | PASS | < 10000 ms | 6919.3 |
| AC-3.16 | POST /_test/reset: n=3 median 18.8 p95 25.7 max 25.7 ms | PASS | < 10000 ms | 25.7 |
| AC-3.16 | POST /advisories: n=600 median 64.9 p95 102.0 max 145.0 ms | PASS | < 1000 ms | 145.0 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 5.9 p95 13.6 max 26.6 ms | PASS | < 1000 ms | 26.6 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 6.5 p95 12.6 max 15.8 ms | PASS | < 1000 ms | 15.8 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 42.9 p95 137.3 max 298.4 ms | PASS | < 1000 ms | 298.4 |
| AC-3.16 | POST /freezes: n=708 median 10.6 p95 15.8 max 32.4 ms | PASS | < 1000 ms | 32.4 |
| AC-3.16 | POST /plans: n=178 median 124.7 p95 407.0 max 768.0 ms | PASS | < 1000 ms | 768.0 |
| AC-3.16 | POST /releases: n=3000 median 80.6 p95 137.7 max 238.2 ms | PASS | < 1000 ms | 238.2 |
| AC-3.16 | POST /yanks: n=59 median 5.9 p95 13.9 max 18.0 ms | PASS | < 1000 ms | 18.0 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 6.049818479979876 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
