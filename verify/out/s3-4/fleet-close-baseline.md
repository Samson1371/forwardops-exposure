# s3_chain.py --fleet baseline (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 30 | 30 of 30 deployments fully upgraded, 30 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 30 of 30 deployments fully upgraded, 30 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 5 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 4 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 2 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 2955 ms | FAIL | < 1000 ms | 2955 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 2841 ms | FAIL | < 1000 ms | 2841 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 718 ms | PASS | < 1000 ms | 718 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 539 ms | PASS | < 1000 ms | 539 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 198 ms | PASS | < 1000 ms | 198 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: POST /plans 794 ms | PASS | < 1000 ms | 794 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: POST /plans 392 ms | PASS | < 1000 ms | 392 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: POST /plans 67 ms | PASS | < 1000 ms | 67 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: POST /plans 56 ms | PASS | < 1000 ms | 56 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: POST /plans 54 ms | PASS | < 1000 ms | 54 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 2880 ms | FAIL | < 1000 ms | 2880 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 2784 ms | FAIL | < 1000 ms | 2784 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 673 ms | PASS | < 1000 ms | 673 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 530 ms | PASS | < 1000 ms | 530 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 156 ms | PASS | < 1000 ms | 156 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: POST /plans 3020 ms | FAIL | < 1000 ms | 3020 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: POST /plans 3465 ms | FAIL | < 1000 ms | 3465 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: POST /plans 742 ms | PASS | < 1000 ms | 742 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: POST /plans 560 ms | PASS | < 1000 ms | 560 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: POST /plans 167 ms | PASS | < 1000 ms | 167 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: POST /plans 2843 ms | FAIL | < 1000 ms | 2843 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: POST /plans 2840 ms | FAIL | < 1000 ms | 2840 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: POST /plans 698 ms | PASS | < 1000 ms | 698 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: POST /plans 663 ms | PASS | < 1000 ms | 663 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: POST /plans 207 ms | PASS | < 1000 ms | 207 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 313 ms | PASS | < 1000 ms | 313 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 326 ms | PASS | < 1000 ms | 326 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 93 ms | PASS | < 1000 ms | 93 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 68 ms | PASS | < 1000 ms | 68 ms |
| AC-3.16 | baseline fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 26 ms | PASS | < 1000 ms | 26 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: POST /plans 722 ms | PASS | < 1000 ms | 722 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: POST /plans 680 ms | PASS | < 1000 ms | 680 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: POST /plans 217 ms | PASS | < 1000 ms | 217 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: POST /plans 163 ms | PASS | < 1000 ms | 163 ms |
| AC-3.16 | baseline fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: POST /plans 120 ms | PASS | < 1000 ms | 120 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 23 ms | PASS | < 1000 ms | 23 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 34 ms | PASS | < 1000 ms | 34 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 13 ms | PASS | < 1000 ms | 13 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 11 ms | PASS | < 1000 ms | 11 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 8 ms | PASS | < 1000 ms | 8 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: POST /plans 63 ms | PASS | < 1000 ms | 63 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: POST /plans 5 ms | PASS | < 1000 ms | 5 ms |
| AC-3.16 | baseline fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
