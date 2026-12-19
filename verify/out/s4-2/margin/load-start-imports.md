# s4_load.py results (state kept)

seed 17, days 180, 50 in flight

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-4.14 | 279 (as_of, known < highest) summary reads unchanged at the end | PASS | unchanged | [] |
| AC-4.18 | 177 plans at volume: rule 3 (every upgrade) | PASS | no violation | [] |
| AC-4.18 | plans at volume: rule 4 (not accepted, current ranges) on a sample of 0 exposures (0 searches too large) | PASS | no violation | [] |
| AC-4.20 | after import at volume: sampled as_of, (as_of, known) and current reads == exporter | PASS | equal | [] |
| AC-4.22 | volume reached | PASS | 3000 releases, 600 advisories | 3000 releases, 600 advisories, 300 deployments x 30, 180 days, {'late': 1062, 'late_refused': 165, 'amend': 118, 'withdraw': 17, 'since': 44, 'accept': 531, 'known_reads': 910, 'asof_reads': 1470, 'plans': 177}, 11648 open exposures at the end |
| AC-4.22 | every request at volume answered as expected | PASS | no unexpected status | [] |
| AC-4.22 | no request during the quarter took 1 s or more | PASS | none | [] |
| AC-4.22 | full-view comparison with the model | NOTE |  | off (--no-model) |
| AC-4.22 | full walk limit 100 as_of 89 known 89 at volume (14704 exposures, 5.9s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 165 known 178 at volume (12141 exposures, 8.4s) | PASS | equal |  |
| AC-4.22 | full walk limit 100 as_of 178 known 179 at volume (11529 exposures, 9.2s) | PASS | equal |  |
| AC-4.22 | export at volume with history within 1 s (max of 3) | PASS | <1000 ms | [119, 166, 173] ms, 24180920 bytes |
| AC-4.22 | import at volume within 10 s -> 204 | PASS | 204 <10000 ms | 204 4242 ms |
| AC-4.22 | import at volume repeated 10 times, each within 10 s -> 204 | PASS | every one 204 <10000 ms | [4242, 3849, 4353, 4230, 3921, 4159, 5285, 4032, 4913, 4912] ms (max 5285, median 4242) |
| AC-4.23 | SIGKILL restart at full volume: healthy within 60 s | PASS | <= 60 s | 5.315168522007298 |
| AC-4.23 | after SIGKILL at volume: sampled as_of, (as_of, known) and current reads unchanged | PASS | equal | [] |
| AC-4.23 | last day still planned after restart | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-4.23 | late scan window after restart (14 back) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"D000","team_id":"T00","criticality":5,"windows":[2,6],"packages":[{"ecosystem":"crane","package":"pkg-01","version":"29.1-1"},{"ecosystem":"crane","package":"pkg-24","version":"26.0+dddddddddddddddddddddddddddddddddddddddddd... |
