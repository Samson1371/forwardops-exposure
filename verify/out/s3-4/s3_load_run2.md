# s3_load.py results

seed 29, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | 177 plans at volume: rule 3 incl. requirements (every upgrade) | PASS | no violation | [] |
| AC-3.6 | plans at volume: rule 4 on a sample of 1050 exposures (139 searches too large) | PASS | no violation | [] |
| AC-3.12 | 116 summary reads of past days unchanged at the end | PASS | unchanged | [] |
| AC-3.14 | after import at volume: sampled as_of days and current reads == exporter | PASS | equal | [] |
| AC-3.16 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases with 9552 requirements (max 10 each), 600 advisories, 300 deployments x 30 (75 with 30-package requirement graphs), 180 days, 177 plans, 59 yanks, 708 freezes, 1470 as_of reads, 13243 open exposures at the end |
| AC-3.16 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-3.16 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-3.16 | state and sampled past days == model at volume | PASS | equal | [] |
| AC-3.16 | full walk limit 100 as_of 90 at volume (14889 exposures, 4.9s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 5) | PASS | <1000 ms | [158, 118, 115, 88, 95] ms, 18163745 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 5090 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 12 ms |
| AC-3.16 | GET /_test/export: n=5 median 115.4 p95 157.9 max 157.9 ms | PASS | < 1000 ms | 157.9 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.3 p95 7.3 max 358.1 ms | PASS | < 1000 ms | 358.1 |
| AC-3.16 | GET /exposures: n=2169 median 22.6 p95 113.0 max 349.0 ms | PASS | < 1000 ms | 349.0 |
| AC-3.16 | GET /health: n=2 median 38.1 p95 38.1 max 38.1 ms | PASS | < 1000 ms | 38.1 |
| AC-3.16 | GET /summary: n=461 median 44.7 p95 117.4 max 350.4 ms | PASS | < 1000 ms | 350.4 |
| AC-3.16 | POST /_test/import: n=1 median 5089.8 p95 5089.8 max 5089.8 ms | PASS | < 10000 ms | 5089.8 |
| AC-3.16 | POST /_test/reset: n=3 median 20.7 p95 28.1 max 28.1 ms | PASS | < 10000 ms | 28.1 |
| AC-3.16 | POST /advisories: n=600 median 62.4 p95 123.6 max 199.3 ms | PASS | < 1000 ms | 199.3 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 8.3 p95 30.9 max 164.2 ms | PASS | < 1000 ms | 164.2 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 8.8 p95 35.9 max 46.0 ms | PASS | < 1000 ms | 46.0 |
| AC-3.16 | POST /deployments/{id}/scans: n=6332 median 63.6 p95 256.8 max 724.9 ms | PASS | < 1000 ms | 724.9 |
| AC-3.16 | POST /freezes: n=708 median 12.6 p95 33.1 max 184.2 ms | PASS | < 1000 ms | 184.2 |
| AC-3.16 | POST /plans: n=178 median 154.0 p95 326.8 max 661.4 ms | PASS | < 1000 ms | 661.4 |
| AC-3.16 | POST /releases: n=3000 median 66.8 p95 118.6 max 659.5 ms | PASS | < 1000 ms | 659.5 |
| AC-3.16 | POST /yanks: n=59 median 8.5 p95 39.1 max 595.7 ms | PASS | < 1000 ms | 595.7 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.567576028988697 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
