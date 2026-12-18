# s3_chain.py --fleet weighted (http://127.0.0.1:18090)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 1000: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 30: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 5: empty plan (no closing set exists) | PASS | 0 | 0 |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000: POST /plans 3276 ms | FAIL | < 1000 ms | 3276 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30: POST /plans 2984 ms | FAIL | < 1000 ms | 2984 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5: POST /plans 3026 ms | FAIL | < 1000 ms | 3026 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 1000: POST /plans 4978 ms | FAIL | < 1000 ms | 4978 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 30: POST /plans 5011 ms | FAIL | < 1000 ms | 5011 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 30 advisories, slots 5: POST /plans 5369 ms | FAIL | < 1000 ms | 5369 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 1000: POST /plans 234 ms | PASS | < 1000 ms | 234 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 30: POST /plans 227 ms | PASS | < 1000 ms | 227 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 40 newer versions (1230 releases), 1 advisories, slots 5: POST /plans 226 ms | PASS | < 1000 ms | 226 ms |
| AC-3.16 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: POST /plans 821 ms | PASS | < 1000 ms | 821 ms |
| AC-3.16 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: POST /plans 775 ms | PASS | < 1000 ms | 775 ms |
| AC-3.16 | weighted fleet 10 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: POST /plans 777 ms | PASS | < 1000 ms | 777 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: POST /plans 2226 ms | FAIL | < 1000 ms | 2226 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: POST /plans 2224 ms | FAIL | < 1000 ms | 2224 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: POST /plans 2332 ms | FAIL | < 1000 ms | 2332 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 1000: POST /plans 23140 ms | FAIL | < 1000 ms | 23140 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 30: POST /plans 23095 ms | FAIL | < 1000 ms | 23095 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 10 newer versions (330 releases), 30 advisories, slots 5: POST /plans 22898 ms | FAIL | < 1000 ms | 22898 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 1000: POST /plans 777 ms | PASS | < 1000 ms | 777 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 30: POST /plans 716 ms | PASS | < 1000 ms | 716 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 2 newer versions (90 releases), 30 advisories, slots 5: POST /plans 634 ms | PASS | < 1000 ms | 634 ms |
