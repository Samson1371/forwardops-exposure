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
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 411 ms | PASS | < 1000 ms | 411 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 91 ms | PASS | < 1000 ms | 91 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 272 ms | PASS | < 1000 ms | 272 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 204 ms | PASS | < 1000 ms | 204 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 405 ms | PASS | < 1000 ms | 405 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 1000 [closes]: POST /plans 292 ms | PASS | < 1000 ms | 292 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 30 [closes]: POST /plans 19 ms | PASS | < 1000 ms | 19 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 5 [closes]: POST /plans 129 ms | PASS | < 1000 ms | 129 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 4 [closes]: POST /plans 124 ms | PASS | < 1000 ms | 124 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 5 advisories, slots 2 [closes]: POST /plans 117 ms | PASS | < 1000 ms | 117 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 140 ms | PASS | < 1000 ms | 140 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 65 ms | PASS | < 1000 ms | 65 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 105 ms | PASS | < 1000 ms | 105 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 99 ms | PASS | < 1000 ms | 99 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 80 ms | PASS | < 1000 ms | 80 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lastonly]: POST /plans 376 ms | PASS | < 1000 ms | 376 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lastonly]: POST /plans 122 ms | PASS | < 1000 ms | 122 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lastonly]: POST /plans 140 ms | PASS | < 1000 ms | 140 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lastonly]: POST /plans 72 ms | PASS | < 1000 ms | 72 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lastonly]: POST /plans 53 ms | PASS | < 1000 ms | 53 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [firstonly]: POST /plans 149 ms | PASS | < 1000 ms | 149 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [firstonly]: POST /plans 69 ms | PASS | < 1000 ms | 69 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [firstonly]: POST /plans 90 ms | PASS | < 1000 ms | 90 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [firstonly]: POST /plans 59 ms | PASS | < 1000 ms | 59 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [firstonly]: POST /plans 49 ms | PASS | < 1000 ms | 49 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [closes]: POST /plans 56 ms | PASS | < 1000 ms | 56 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [closes]: POST /plans 23 ms | PASS | < 1000 ms | 23 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [closes]: POST /plans 59 ms | PASS | < 1000 ms | 59 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [closes]: POST /plans 42 ms | PASS | < 1000 ms | 42 ms |
| AC-3.16 | weighted fleet 30 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [closes]: POST /plans 60 ms | PASS | < 1000 ms | 60 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 1000 [closes]: POST /plans 178 ms | PASS | < 1000 ms | 178 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 30 [closes]: POST /plans 82 ms | PASS | < 1000 ms | 82 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 5 [closes]: POST /plans 213 ms | PASS | < 1000 ms | 213 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 4 [closes]: POST /plans 142 ms | PASS | < 1000 ms | 142 ms |
| AC-3.16 | weighted fleet 300 deployments x 30 packages, 20 newer versions (630 releases), 30 advisories, slots 2 [closes]: POST /plans 85 ms | PASS | < 1000 ms | 85 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 1000 [lock]: POST /plans 12 ms | PASS | < 1000 ms | 12 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 30 [lock]: POST /plans 11 ms | PASS | < 1000 ms | 11 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 5 [lock]: POST /plans 13 ms | PASS | < 1000 ms | 13 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 4 [lock]: POST /plans 11 ms | PASS | < 1000 ms | 11 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 30 advisories, slots 2 [lock]: POST /plans 11 ms | PASS | < 1000 ms | 11 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 1000 [lastonly]: POST /plans 36 ms | PASS | < 1000 ms | 36 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 30 [lastonly]: POST /plans 8 ms | PASS | < 1000 ms | 8 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 5 [lastonly]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 4 [lastonly]: POST /plans 7 ms | PASS | < 1000 ms | 7 ms |
| AC-3.16 | weighted fleet 1 deployments x 30 packages, 99 newer versions (3000 releases), 1 advisories, slots 2 [lastonly]: POST /plans 6 ms | PASS | < 1000 ms | 6 ms |
