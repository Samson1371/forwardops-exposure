# s3_chain.py --dense baseline (http://127.0.0.1:18091)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.18 | baseline dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 1000: 1 plan + 49 reads in flight, every request 2xx within 1 s | FAIL | all < 1000 ms | 50 of 50 >= 1 s, max [('GET /summary', 43979)], statuses [200, 201] |
