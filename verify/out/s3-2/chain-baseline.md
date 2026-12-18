# s3_chain.py baseline (http://127.0.0.1:18090)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | baseline dead N=29 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline back N=29 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline closes N=29 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline closes N=29 (30 packages), slots 29: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline closes N=29 (30 packages), slots 1000: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline pair N=27 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline steps N=29 (30 packages), slots 30: rule 3 | PASS | no violation | [] |
| AC-3.5 | baseline dead N=29 (30 packages), slots 1000: rule 3 | PASS | no violation | [] |
| AC-3.6 | baseline dead N=29 (30 packages), slots 30: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline dead N=29 (30 packages), slots 30 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline back N=29 (30 packages), slots 30: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline back N=29 (30 packages), slots 30 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline closes N=29 (30 packages), slots 30: 30 upgrades | PASS | 30 | 30 |
| AC-3.6 | baseline closes N=29 (30 packages), slots 29: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline closes N=29 (30 packages), slots 29 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline closes N=29 (30 packages), slots 1000: 30 upgrades | PASS | 30 | 30 |
| AC-3.6 | baseline pair N=27 (30 packages), slots 30: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline pair N=27 (30 packages), slots 30 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline steps N=29 (30 packages), slots 30: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline steps N=29 (30 packages), slots 30 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.6 | baseline dead N=29 (30 packages), slots 1000: 0 upgrades | PASS | 0 | 0 |
| AC-3.6 | baseline dead N=29 (30 packages), slots 1000 | NOTE |  | note: rule 4 search skipped: d1/A1: more than 400000 candidate sets |
| AC-3.16 | baseline dead N=29 (30 packages), slots 30: POST /plans 14 ms | PASS | < 1000 ms | 14 ms |
| AC-3.16 | baseline back N=29 (30 packages), slots 30: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 30: POST /plans 64 ms | PASS | < 1000 ms | 64 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 29: POST /plans 67 ms | PASS | < 1000 ms | 67 ms |
| AC-3.16 | baseline closes N=29 (30 packages), slots 1000: POST /plans 29 ms | PASS | < 1000 ms | 29 ms |
| AC-3.16 | baseline pair N=27 (30 packages), slots 30: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
| AC-3.16 | baseline steps N=29 (30 packages), slots 30: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
| AC-3.16 | baseline dead N=29 (30 packages), slots 1000: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
