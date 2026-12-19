# s3_chain.py --fleet weighted (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.18 | weighted fleet 300 x 30 packages, 99 newer versions, 30 advisories [closes], slots 5: 1 plan + 49 reads in flight: every request 2xx within 1 s | PASS | all < 1000 ms | 0 of 50 >= 1 s, max [], statuses [200, 201] |
| AC-3.18 | weighted fleet 300 x 30 packages, 99 newer versions, 5 advisories [closes], slots 5: 1 plan + 49 reads in flight: every request 2xx within 1 s | PASS | all < 1000 ms | 0 of 50 >= 1 s, max [], statuses [200, 201] |
