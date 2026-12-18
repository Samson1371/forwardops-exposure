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
| AC-3.16 | full walk limit 100 as_of 90 at volume (14406 exposures, 6.3s) | PASS | equal |  |
| AC-3.16 | export at volume with history within 1 s (max of 20) | PASS | <1000 ms | [196, 135, 142, 143, 113, 121, 112, 148, 101, 109, 108, 121, 133, 86, 97, 106, 120, 216, 108, 116] ms, 17817271 bytes |
| AC-3.16 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 5930 ms |
| AC-3.16 | reset over full-volume state within 10 s | PASS | <10000 ms | 204 13 ms |
| AC-3.16 | GET /_test/export: n=20 median 120.3 p95 216.2 max 216.2 ms | PASS | < 1000 ms | 216.2 |
| AC-3.16 | GET /deployments/{id}: n=5980 median 1.5 p95 4.7 max 217.6 ms | PASS | < 1000 ms | 217.6 |
| AC-3.16 | GET /exposures: n=2096 median 29.8 p95 143.4 max 231.3 ms | PASS | < 1000 ms | 231.3 |
| AC-3.16 | GET /health: n=2 median 13.0 p95 13.0 max 13.0 ms | PASS | < 1000 ms | 13.0 |
| AC-3.16 | GET /summary: n=456 median 53.6 p95 152.4 max 225.4 ms | PASS | < 1000 ms | 225.4 |
| AC-3.16 | POST /_test/import: n=1 median 5930.1 p95 5930.1 max 5930.1 ms | PASS | < 10000 ms | 5930.1 |
| AC-3.16 | POST /_test/reset: n=3 median 25.4 p95 27.1 max 27.1 ms | PASS | < 10000 ms | 27.1 |
| AC-3.16 | POST /advisories: n=600 median 74.5 p95 149.9 max 180.4 ms | PASS | < 1000 ms | 180.4 |
| AC-3.16 | POST /advisories/{id}/exploited: n=44 median 6.1 p95 9.7 max 14.9 ms | PASS | < 1000 ms | 14.9 |
| AC-3.16 | POST /deployments/{id}/changes: n=29 median 5.9 p95 16.7 max 17.0 ms | PASS | < 1000 ms | 17.0 |
| AC-3.16 | POST /deployments/{id}/scans: n=6238 median 42.5 p95 136.0 max 269.7 ms | PASS | < 1000 ms | 269.7 |
| AC-3.16 | POST /freezes: n=708 median 10.8 p95 18.2 max 97.9 ms | PASS | < 1000 ms | 97.9 |
| AC-3.16 | POST /plans: n=178 median 116.6 p95 400.3 max 821.6 ms | PASS | < 1000 ms | 821.6 |
| AC-3.16 | POST /releases: n=3000 median 72.1 p95 108.0 max 155.6 ms | PASS | < 1000 ms | 155.6 |
| AC-3.16 | POST /yanks: n=59 median 6.0 p95 12.7 max 14.8 ms | PASS | < 1000 ms | 14.8 |
| AC-3.17 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.7946474949712865 |
| AC-3.17 | after SIGKILL at volume: sampled as_of days and current reads unchanged | PASS | equal | [] |
| AC-3.17 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
