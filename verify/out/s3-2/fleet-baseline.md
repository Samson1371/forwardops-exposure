# s3_chain.py --fleet baseline (http://127.0.0.1:18090)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000: POST /plans 2928 ms | FAIL | < 1000 ms | 2928 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30: POST /plans 2675 ms | FAIL | < 1000 ms | 2675 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5: POST /plans 2769 ms | FAIL | < 1000 ms | 2769 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 1000: POST /plans 4773 ms | FAIL | < 1000 ms | 4773 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 30: POST /plans 4958 ms | FAIL | < 1000 ms | 4958 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 5: POST /plans 4829 ms | FAIL | < 1000 ms | 4829 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 1000: POST /plans 215 ms | PASS | < 1000 ms | 215 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 30: POST /plans 211 ms | PASS | < 1000 ms | 211 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 5: POST /plans 238 ms | PASS | < 1000 ms | 238 ms |
| AC-3.16 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: POST /plans 808 ms | PASS | < 1000 ms | 808 ms |
| AC-3.16 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: POST /plans 762 ms | PASS | < 1000 ms | 762 ms |
| AC-3.16 | baseline fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: POST /plans 782 ms | PASS | < 1000 ms | 782 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: POST /plans 2218 ms | FAIL | < 1000 ms | 2218 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: POST /plans 2216 ms | FAIL | < 1000 ms | 2216 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: POST /plans 2372 ms | FAIL | < 1000 ms | 2372 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: POST /plans 22167 ms | FAIL | < 1000 ms | 22167 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: POST /plans 22636 ms | FAIL | < 1000 ms | 22636 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: POST /plans 22706 ms | FAIL | < 1000 ms | 22706 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 1000: POST /plans 740 ms | PASS | < 1000 ms | 740 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 30: POST /plans 752 ms | PASS | < 1000 ms | 752 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 5: POST /plans 715 ms | PASS | < 1000 ms | 715 ms |
