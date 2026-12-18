# s3_chain.py --fleet baseline (http://127.0.0.1:18090)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.18 | baseline fleet 1 x 30 packages, 99 newer versions, 1 advisories: 1 plan + 49 reads in flight: every request 2xx within 1 s | PASS | all < 1000 ms | 0 of 50 >= 1 s, max [], statuses [200, 201] |
| AC-3.18 | baseline fleet 300 x 30 packages, 99 newer versions, 30 advisories: 1 plan + 49 reads in flight: every request 2xx within 1 s | PASS | all < 1000 ms | 0 of 50 >= 1 s, max [], statuses [200, 201] |
