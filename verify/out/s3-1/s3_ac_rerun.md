# s3_ac.py results

base http://127.0.0.1:18090  container None  start http://127.0.0.1:18091  s2 None  s1 None  rows {'PASS': 168, 'FAIL': 0, 'NOTE': 0}

## Verdict per AC

| AC | Result |
|---|---|
| AC-3.3 | PASS |
| AC-3.4 | PASS |
| AC-3.5 | PASS |
| AC-3.6 | PASS |
| AC-3.7 | PASS |
| AC-3.9 | PASS |
| AC-3.10 | PASS |
| AC-3.11 | PASS |
| AC-3.12 | PASS |
| AC-3.14 | PASS |
| AC-3.15 | PASS |

## Failures and notes

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|

## All checks

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.3 | scan writes api 1.0.0+build.7 (same version as 1.0.0): its requires apply | PASS | ['api', 'worker'] | {('d1', 'A-api'): ['api'], ('d1', 'A-libz'): ['api', 'worker'], ('d1', 'A-worker'): ['worker']} |
| AC-3.3 | api at 1.0.1 (released without requires) requires nothing: libz via [worker] | PASS | ['worker'] | {('d1', 'A-api'): ['api'], ('d1', 'A-libz'): ['worker'], ('d1', 'A-worker'): ['worker']} |
| AC-3.3 | api 2.0.0 requires libz >= 1.1.0 (does not hold) and not-run (absent): libz via [api, worker] | PASS | ['api', 'worker'] | {('d1', 'A-api'): ['api'], ('d1', 'A-libz'): ['api', 'worker'], ('d1', 'A-worker'): ['worker']} |
| AC-3.3 | heron libz is not required by wren packages: via [libz] | PASS | ['libz'] | {('d3', 'A-libz'): ['a-b', 'a1', 'ab', 'zz9'], ('d3', 'H-libz'): ['libz']} |
| AC-3.3 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.3 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.3 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.3 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.4 | spec example: libz via [api, worker] | PASS | ['api', 'worker'] | {('d1', 'A-api'): ['api'], ('d1', 'A-libz'): ['api', 'worker'], ('d1', 'A-worker'): ['worker']} |
| AC-3.4 | spec example: api via [api] (itself, top-level) | PASS | ['api'] | {('d1', 'A-api'): ['api'], ('d1', 'A-libz'): ['api', 'worker'], ('d1', 'A-worker'): ['worker']} |
| AC-3.4 | every exposure record == model (with via) | PASS | equal |  |
| AC-3.4 | api moved to a release requiring nothing: libz via [worker] | PASS | ['worker'] | {('d1', 'A-api'): ['api'], ('d1', 'A-libz'): ['worker'], ('d1', 'A-worker'): ['worker']} |
| AC-3.4 | nothing running requires libz: libz via [libz] | PASS | ['libz'] | {('d1', 'A-api'): ['api'], ('d1', 'A-libz'): ['libz']} |
| AC-3.4 | after graph changes: records == model | PASS | equal |  |
| AC-3.4 | requirement cycle a <-> b, nothing else: via [] for both | PASS | [] and [] | {('d2', 'P-a'): [], ('d2', 'P-b'): []} |
| AC-3.4 | chain top -> mid -> a <-> b: via [top] for a, b, mid, top | PASS | [top] x4 | {('d2', 'P-a'): ['top'], ('d2', 'P-b'): ['top'], ('d2', 'P-mid'): ['top'], ('d2', 'P-top'): ['top']} |
| AC-3.4 | four tops: via sorted by code point (a-b, a1, ab, zz9) | PASS | ['a-b', 'a1', 'ab', 'zz9'] | {('d3', 'A-libz'): ['a-b', 'a1', 'ab', 'zz9'], ('d3', 'H-libz'): ['libz']} |
| AC-3.4 | all records incl. team views and ecosystem filters == model | PASS | equal |  |
| AC-3.4 | team view carries via | PASS | via lists | [{'deployment_id': 'd1', 'advisory_id': 'A-api', 'ecosystem': 'wren', 'package': 'api', 'version': '2.0.0', 'via': ['api'], 'opened_day': 2, 'fix_by': 92, 'exploited': False, 'overdue': False}] |
| AC-3.4 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.4 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.4 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.4 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.5 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.5 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.5 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.5 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.5 | start policy, spec example, wren, slots 3: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, wren, slots 1000: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, wren, slots 2: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, wren, slots 1: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, wren, slots 0: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, plain, slots 3: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, plain, slots 2: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, worker 2.0.0 yanked, slots 3: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example + worker 2.1.0, slots 3: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, day outside windows: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example, frozen: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example x2 deployments (wren, shared slots), slots 4: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example x2 (plain), slots 3: one deployment: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits): rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, only libz 2.5.0 closes, app must move: 1 slot -> nothing: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, libz 1.5 requires zlib (not run): oldest allowed closer 1.6: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, cycle a <-> b must move together, 2 slots: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | start policy, broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.6 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.6 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.6 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.6 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.6 | start policy, spec example, wren, slots 3: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, wren, slots 3: plan == [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] |
| AC-3.6 | start policy, spec example, wren, slots 1000: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, wren, slots 1000: plan == [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] |
| AC-3.6 | start policy, spec example, wren, slots 2: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, wren, slots 2: plan == [] | PASS | [] | [] |
| AC-3.6 | start policy, spec example, wren, slots 1: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, wren, slots 1: plan == [] | PASS | [] | [] |
| AC-3.6 | start policy, spec example, wren, slots 0: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, wren, slots 0: plan == [] | PASS | [] | [] |
| AC-3.6 | start policy, spec example, plain, slots 3: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, plain, slots 3: plan == [('d1', 'plain', 'api', '2.0.0'), ('d1', 'plain', 'libz', '1.1.0'), ('d1', 'plain', 'worker', '2.0.0')] | PASS | [('d1', 'plain', 'api', '2.0.0'), ('d1', 'plain', 'libz', '1.1.0'), ('d1', 'plain', 'worker', '2.0.0')] | [('d1', 'plain', 'api', '2.0.0'), ('d1', 'plain', 'libz', '1.1.0'), ('d1', 'plain', 'worker', '2.0.0')] |
| AC-3.6 | start policy, spec example, plain, slots 2: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, plain, slots 2: plan == [] | PASS | [] | [] |
| AC-3.6 | start policy, spec example, worker 2.0.0 yanked, slots 3: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, worker 2.0.0 yanked, slots 3: plan == [] | PASS | [] | [] |
| AC-3.6 | start policy, spec example + worker 2.1.0, slots 3: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example + worker 2.1.0, slots 3: plan == [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.1.0')] | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.1.0')] | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.1.0')] |
| AC-3.6 | start policy, spec example, day outside windows: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, day outside windows: plan == [] | PASS | [] | [] |
| AC-3.6 | start policy, spec example, frozen: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example, frozen: plan == [] | PASS | [] | [] |
| AC-3.6 | start policy, spec example x2 deployments (wren, shared slots), slots 4: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example x2 deployments (wren, shared slots), slots 4: plan == [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0'), ('d2', 'wren', 'api', '2.0.0'), ('d2', 'wren', 'libz', '1.1.0'), ('d2', 'wren'... | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0'), ('d2', 'wren', 'api', '2.0.0'), ('d2', 'wren', 'libz', '1.1.0'), ('d2', 'wren', 'worker', '2.0.0')] | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0'), ('d2', 'wren', 'api', '2.0.0'), ('d2', 'wren', 'libz', '1.1.0'), ('d2', 'wren', 'worker', '2.0.0')] |
| AC-3.6 | start policy, spec example x2 (plain), slots 3: one deployment: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example x2 (plain), slots 3: one deployment: plan == [('d2', 'plain', 'api', '2.0.0'), ('d2', 'plain', 'libz', '1.1.0'), ('d2', 'plain', 'worker', '2.0.0')] | PASS | [('d2', 'plain', 'api', '2.0.0'), ('d2', 'plain', 'libz', '1.1.0'), ('d2', 'plain', 'worker', '2.0.0')] | [('d2', 'plain', 'api', '2.0.0'), ('d2', 'plain', 'libz', '1.1.0'), ('d2', 'plain', 'worker', '2.0.0')] |
| AC-3.6 | start policy, spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits): rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits): plan == [('d2', 'plain', 'api', '2.0.0'), ('d2', 'plain', 'libz', '1.1.0'), ('d2', 'plain', 'worker', '2.0.0')] | PASS | [('d2', 'plain', 'api', '2.0.0'), ('d2', 'plain', 'libz', '1.1.0'), ('d2', 'plain', 'worker', '2.0.0')] | [('d2', 'plain', 'api', '2.0.0'), ('d2', 'plain', 'libz', '1.1.0'), ('d2', 'plain', 'worker', '2.0.0')] |
| AC-3.6 | start policy, requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: plan == [('d1', 'plain', 'libz', '1.5.0')] | PASS | [('d1', 'plain', 'libz', '1.5.0')] | [('d1', 'plain', 'libz', '1.5.0')] |
| AC-3.6 | start policy, only libz 2.5.0 closes, app must move: 1 slot -> nothing: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, only libz 2.5.0 closes, app must move: 1 slot -> nothing: plan == [] | PASS | [] | [] |
| AC-3.6 | start policy, only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: plan == [('d1', 'plain', 'app', '2.0.0'), ('d1', 'plain', 'libz', '2.5.0')] | PASS | [('d1', 'plain', 'app', '2.0.0'), ('d1', 'plain', 'libz', '2.5.0')] | [('d1', 'plain', 'app', '2.0.0'), ('d1', 'plain', 'libz', '2.5.0')] |
| AC-3.6 | start policy, libz 1.5 requires zlib (not run): oldest allowed closer 1.6: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, libz 1.5 requires zlib (not run): oldest allowed closer 1.6: plan == [('d1', 'heron', 'libz', '1.6')] | PASS | [('d1', 'heron', 'libz', '1.6')] | [('d1', 'heron', 'libz', '1.6')] |
| AC-3.6 | start policy, cycle a <-> b must move together, 2 slots: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, cycle a <-> b must move together, 2 slots: plan == [('d1', 'crane', 'a', '2'), ('d1', 'crane', 'b', '2')] | PASS | [('d1', 'crane', 'a', '2'), ('d1', 'crane', 'b', '2')] | [('d1', 'crane', 'a', '2'), ('d1', 'crane', 'b', '2')] |
| AC-3.6 | start policy, broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | start policy, broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: plan == [('d1', 'plain', 'other', '1.2.0')] | PASS | [('d1', 'plain', 'other', '1.2.0')] | [('d1', 'plain', 'other', '1.2.0')] |
| AC-3.7 | start policy, spec example, wren, slots 3: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{"de |
| AC-3.7 | start policy, spec example, wren, slots 1000: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{ |
| AC-3.7 | start policy, spec example, wren, slots 2: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":2,"upgrades":[]}} |
| AC-3.7 | start policy, spec example, wren, slots 1: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1,"upgrades":[]}} |
| AC-3.7 | start policy, spec example, wren, slots 0: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":0,"upgrades":[]}} |
| AC-3.7 | start policy, spec example, plain, slots 3: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"plain","package":"api","version":"2.0.0"},{" |
| AC-3.7 | start policy, spec example, plain, slots 2: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":2,"upgrades":[]}} |
| AC-3.7 | start policy, spec example, worker 2.0.0 yanked, slots 3: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[]}} |
| AC-3.7 | start policy, spec example + worker 2.1.0, slots 3: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":4,"slots":3,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{"de |
| AC-3.7 | start policy, spec example, day outside windows: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1000,"upgrades":[]}} |
| AC-3.7 | start policy, spec example, frozen: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1000,"upgrades":[]}} |
| AC-3.7 | start policy, spec example x2 deployments (wren, shared slots), slots 4: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":4,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{"de |
| AC-3.7 | start policy, spec example x2 (plain), slots 3: one deployment: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[{"deployment_id":"d2","ecosystem":"plain","package":"libz","version":"1.1.0"},{"deployment_id":"d2","ecosystem":"plain","package":"api","version":"2.0.0"},{" |
| AC-3.7 | start policy, spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits): plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":5,"upgrades":[{"deployment_id":"d2","ecosystem":"plain","package":"libz","version":"1.1.0"},{"deployment_id":"d2","ecosystem":"plain","package":"api","version":"2.0.0"},{" |
| AC-3.7 | start policy, requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"1.5.0"}]}} |
| AC-3.7 | start policy, only libz 2.5.0 closes, app must move: 1 slot -> nothing: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1,"upgrades":[]}} |
| AC-3.7 | start policy, only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":2,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"2.5.0"},{"deployment_id":"d1","ecosystem":"plain","package":"app","version":"2.0.0"}]}} |
| AC-3.7 | start policy, libz 1.5 requires zlib (not run): oldest allowed closer 1.6: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":5,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"1.6"}]}} |
| AC-3.7 | start policy, cycle a <-> b must move together, 2 slots: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":2,"upgrades":[{"deployment_id":"d1","ecosystem":"crane","package":"a","version":"2"},{"deployment_id":"d1","ecosystem":"crane","package":"b","version":"2"}]}} |
| AC-3.7 | start policy, broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":5,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"other","version":"1.2.0"}]}} |
| AC-3.9 | seed 1: 250 random ops with requires ({'compare': 26, 'plans': 42, 'asof': 51, 'unexpected': 0, 'skipped_search': 0, 'requires': 28}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.9 | seed 2: 250 random ops with requires ({'compare': 25, 'plans': 27, 'asof': 49, 'unexpected': 0, 'skipped_search': 0, 'requires': 32}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.9 | seed 3: 250 random ops with requires ({'compare': 26, 'plans': 37, 'asof': 52, 'unexpected': 0, 'skipped_search': 0, 'requires': 27}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.9 | seed 4: 250 random ops with requires ({'compare': 24, 'plans': 32, 'asof': 48, 'unexpected': 0, 'skipped_search': 0, 'requires': 27}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.9 | history world (requires, close, reopen, yank, freeze): every day == model | PASS | equal |  |
| AC-3.10 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.10 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.10 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.10 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.11 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.11 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.11 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.11 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.12 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.12 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.12 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.12 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.14 | tampered stage-3 document (int leaf ['version'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-3.14 | tampered stage-3 document (str leaf ['format'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-3.14 | tampered stage-3 document (last int leaf ['entries', 21, 'b', 'day'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-3.14 | tampered stage-3 document (extra top-level key) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-3.14 | tampered stage-3 document (first top-level key removed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-3.14 | tampered stage-3 document (malformed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-3.14 | tampered stage-3 document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-3.14 | tampered stage-3 document (list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-3.14 | tampered stage-3 document (null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-3.14 | tampered stage-3 document (foreign doc) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-3.14 | refused documents changed nothing | PASS | unchanged | changed |
| AC-3.14 | stage-3 round trip -> 204 | PASS | 204 | 204  |
| AC-3.14 | round trip: every as_of 0..11 and the current reads unchanged | PASS | equal | [] |
| AC-3.14 | after stage-3 round trip: repeats of releases with requires (incl. a refusal) and a plan: byte-equal | PASS | equal | [] |
| AC-3.14 | requires kept: api 2.0.0 again -> already_released | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-3.14 | requires in effect after the round trip (via after a new scan) == model | PASS | equal |  |
| AC-3.15 | start policy, spec example, wren, slots 3: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | matches |
| AC-3.15 | start policy, spec example, wren, slots 1000: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | matches |
| AC-3.15 | start policy, spec example, wren, slots 2: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [] | matches |
| AC-3.15 | start policy, spec example, wren, slots 1: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [] | matches |
| AC-3.15 | start policy, spec example, wren, slots 0: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [] | matches |
| AC-3.15 | start policy, spec example, plain, slots 3: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'plain', 'api', '2.0.0'), ('d1', 'plain', 'libz', '1.1.0'), ('d1', 'plain', 'worker', '2.0.0')] | matches |
| AC-3.15 | start policy, spec example, plain, slots 2: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [] | matches |
| AC-3.15 | start policy, spec example, worker 2.0.0 yanked, slots 3: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [] | matches |
| AC-3.15 | start policy, spec example + worker 2.1.0, slots 3: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.1.0')] | matches |
| AC-3.15 | start policy, spec example, day outside windows: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [] | matches |
| AC-3.15 | start policy, spec example, frozen: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [] | matches |
| AC-3.15 | start policy, spec example x2 deployments (wren, shared slots), slots 4: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0'), ('d2', 'wren', 'api', '2.0.0'), ('d2', 'wren', 'libz', '1.1.0'), ('d2', 'wren', 'worker', '2.0.0')] | matches |
| AC-3.15 | start policy, spec example x2 (plain), slots 3: one deployment: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d2', 'plain', 'api', '2.0.0'), ('d2', 'plain', 'libz', '1.1.0'), ('d2', 'plain', 'worker', '2.0.0')] | matches |
| AC-3.15 | start policy, spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits): == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d2', 'plain', 'api', '2.0.0'), ('d2', 'plain', 'libz', '1.1.0'), ('d2', 'plain', 'worker', '2.0.0')] | matches |
| AC-3.15 | start policy, requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'plain', 'libz', '1.5.0')] | matches |
| AC-3.15 | start policy, only libz 2.5.0 closes, app must move: 1 slot -> nothing: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [] | matches |
| AC-3.15 | start policy, only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'plain', 'app', '2.0.0'), ('d1', 'plain', 'libz', '2.5.0')] | matches |
| AC-3.15 | start policy, libz 1.5 requires zlib (not run): oldest allowed closer 1.6: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'heron', 'libz', '1.6')] | matches |
| AC-3.15 | start policy, cycle a <-> b must move together, 2 slots: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'crane', 'a', '2'), ('d1', 'crane', 'b', '2')] | matches |
| AC-3.15 | start policy, broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: == stage-3 starting policy (A24 ruling: slots never stop it) | PASS | [('d1', 'plain', 'other', '1.2.0')] | matches |
| AC-3.15 | seed 2001: 250 random ops with requires ({'compare': 26, 'plans': 26, 'asof': 51, 'unexpected': 0, 'skipped_search': 0, 'requires': 33}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.15 | seed 2002: 250 random ops with requires ({'compare': 25, 'plans': 31, 'asof': 50, 'unexpected': 0, 'skipped_search': 0, 'requires': 30}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.15 | seed 2003: 250 random ops with requires ({'compare': 26, 'plans': 38, 'asof': 51, 'unexpected': 0, 'skipped_search': 0, 'requires': 28}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.15 | seed 2004: 250 random ops with requires ({'compare': 26, 'plans': 32, 'asof': 51, 'unexpected': 0, 'skipped_search': 0, 'requires': 32}): state, via, as_of == model; plans legal and full | PASS |  |  |

## Latency (ms) per endpoint

| endpoint | n | median | p95 | max |
|---|---|---|---|---|
| GET /_test/export | 1 | 6.3 | 6.3 | 6.3 |
| GET /deployments/{id} | 3262 | 1.5 | 2.4 | 24.4 |
| GET /exposures | 1077 | 1.6 | 2.4 | 16.7 |
| GET /health | 1 | 8.4 | 8.4 | 8.4 |
| GET /summary | 683 | 1.5 | 2.4 | 10.8 |
| POST /_test/import | 11 | 1.6 | 28.0 | 28.0 |
| POST /_test/reset | 7 | 14.8 | 25.2 | 25.2 |
| POST /advisories | 124 | 5.6 | 8.7 | 12.3 |
| POST /advisories/{id}/exploited | 55 | 5.7 | 9.9 | 15.1 |
| POST /deployments/{id}/changes | 54 | 5.6 | 10.0 | 15.5 |
| POST /deployments/{id}/scans | 407 | 5.8 | 8.9 | 24.0 |
| POST /freezes | 47 | 5.5 | 10.1 | 17.2 |
| POST /plans | 140 | 5.9 | 8.9 | 13.0 |
| POST /releases | 374 | 5.6 | 9.4 | 15.9 |
| POST /yanks | 60 | 5.5 | 6.7 | 15.1 |
