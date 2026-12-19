# s3_chain.py --dense weighted (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.18 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=20, 600 advisories, seed 1, slots 1000: 1 plan + 49 reads in flight, every request 2xx within 1 s | PASS | all < 1000 ms | 0 of 50 >= 1 s, max [], statuses [200, 201] |
| AC-3.18 | weighted dense 300 x 30 packages, 100 versions, 10 reqs W=50, 600 advisories, seed 1, slots 1000: 1 plan + 49 reads in flight, every request 2xx within 1 s | PASS | all < 1000 ms | 0 of 50 >= 1 s, max [], statuses [200, 201] |
