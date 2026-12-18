# s3_chain.py --fleet weighted (http://127.0.0.1:18090)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.18 | weighted fleet 300 x 30 packages, 99 newer versions, 30 advisories [closes], slots 5: 1 plan + 49 reads in flight: every request 2xx within 1 s | FAIL | all < 1000 ms | 50 of 50 >= 1 s, max [('GET /summary', 44499)], statuses [200, 201] |
