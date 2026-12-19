# s3_chain.py --fleet weighted (http://127.0.0.1:18092)

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: slots used <= slots (shared) | PASS | <= 5 | 5 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: slots used <= slots (shared) | PASS | <= 4 | 4 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: slots used <= slots (shared) | PASS | <= 2 | 2 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: slots used <= slots (shared) | PASS | <= 1000 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: slots used <= slots (shared) | PASS | <= 30 | 30 |
| AC-3.5 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: rule 3 on every upgraded deployment | PASS | no violation | [] |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 30 | 30 of 30 deployments fully upgraded, 30 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 30 deployments fully upgraded, 30 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 30 deployments fully upgraded, 30 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: every deployment closes k (its set fits) | PASS | 300 | 300 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: not empty | PASS | > 0 upgrades | 1 of 300 deployments fully upgraded, 300 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: not empty | PASS | > 0 upgrades | 0 of 300 deployments fully upgraded, 300 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 5 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 4 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: not empty | PASS | > 0 upgrades | 0 of 1 deployments fully upgraded, 1 with upgrades, 2 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: every deployment closes k (its set fits) | PASS | 1 | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: not empty | PASS | > 0 upgrades | 1 of 1 deployments fully upgraded, 1 with upgrades, 30 slots used |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.6 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: empty plan (no closing set fits) | PASS | 0 | 0 |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 553 ms | PASS | < 1000 ms | 553 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 110 ms | PASS | < 1000 ms | 110 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 319 ms | PASS | < 1000 ms | 319 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 344 ms | PASS | < 1000 ms | 344 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 434 ms | PASS | < 1000 ms | 434 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: POST /plans 329 ms | PASS | < 1000 ms | 329 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: POST /plans 43 ms | PASS | < 1000 ms | 43 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: POST /plans 145 ms | PASS | < 1000 ms | 145 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: POST /plans 135 ms | PASS | < 1000 ms | 135 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: POST /plans 126 ms | PASS | < 1000 ms | 126 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 565 ms | PASS | < 1000 ms | 565 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 125 ms | PASS | < 1000 ms | 125 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 197 ms | PASS | < 1000 ms | 197 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 205 ms | PASS | < 1000 ms | 205 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 133 ms | PASS | < 1000 ms | 133 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: POST /plans 457 ms | PASS | < 1000 ms | 457 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: POST /plans 147 ms | PASS | < 1000 ms | 147 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: POST /plans 145 ms | PASS | < 1000 ms | 145 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: POST /plans 104 ms | PASS | < 1000 ms | 104 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: POST /plans 99 ms | PASS | < 1000 ms | 99 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: POST /plans 659 ms | PASS | < 1000 ms | 659 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: POST /plans 148 ms | PASS | < 1000 ms | 148 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: POST /plans 141 ms | PASS | < 1000 ms | 141 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: POST /plans 98 ms | PASS | < 1000 ms | 98 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: POST /plans 86 ms | PASS | < 1000 ms | 86 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 125 ms | PASS | < 1000 ms | 125 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 26 ms | PASS | < 1000 ms | 26 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 162 ms | PASS | < 1000 ms | 162 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 94 ms | PASS | < 1000 ms | 94 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 91 ms | PASS | < 1000 ms | 91 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: POST /plans 234 ms | PASS | < 1000 ms | 234 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: POST /plans 111 ms | PASS | < 1000 ms | 111 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: POST /plans 245 ms | PASS | < 1000 ms | 245 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: POST /plans 206 ms | PASS | < 1000 ms | 206 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: POST /plans 104 ms | PASS | < 1000 ms | 104 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 38 ms | PASS | < 1000 ms | 38 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 15 ms | PASS | < 1000 ms | 15 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 49 ms | PASS | < 1000 ms | 49 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 39 ms | PASS | < 1000 ms | 39 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 14 ms | PASS | < 1000 ms | 14 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: POST /plans 26 ms | PASS | < 1000 ms | 26 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: POST /plans 11 ms | PASS | < 1000 ms | 11 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
