# s1_ac.py results

base http://127.0.0.1:28080  container vs4  rows {'PASS': 828, 'FAIL': 0, 'NOTE': 8}

## Verdict per AC

| AC | Result |
|---|---|
| AC-1.1 | PASS |
| AC-1.2 | PASS |
| AC-1.3 | PASS |
| AC-1.4 | PASS |
| AC-1.5 | PASS |
| AC-1.6 | PASS |
| AC-1.9 | PASS |
| AC-1.11 | PASS |
| AC-1.12 | PASS |
| AC-1.13 | PASS |
| AC-1.14 | PASS |
| AC-1.15 | PASS |
| AC-1.16 | PASS |
| AC-1.17 | PASS |
| AC-1.18 | PASS |
| AC-1.19 | PASS |
| AC-1.20 | PASS |
| AC-1.21 | PASS |
| AC-1.22 | PASS |
| AC-1.23 | PASS |
| AC-1.24 | PASS |
| AC-1.25 | PASS |
| AC-1.26 | PASS |
| AC-1.27 | PASS |
| AC-1.28 | PASS |
| AC-1.29 | PASS |
| AC-1.30 | PASS |
| AC-1.31 | PASS |
| AC-1.32 | PASS |
| AC-1.33 | PASS |
| AC-1.34 | PASS |
| AC-1.35 | PASS |
| AC-1.36 | PASS |
| AC-1.37 | PASS |
| AC-1.38 | PASS |
| AC-1.39 | PASS |

## Failures and notes

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-1.4 | ssl upgrades (cannot close A3: every version inside) | NOTE |  | 0 ssl upgrades |
| AC-1.12 | scan one day back | NOTE |  | stage 4 (AC-4.11 late scan, changes nothing now): 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.1.0"}],"last_scan_day":10}} |
| AC-1.18 | GET //health | NOTE |  | answered as /health (200); spec silent on normalization |
| AC-1.18 | GET //deployments/d1 | NOTE |  | answered as /deployments/d1 (200); spec silent on normalization |
| AC-1.18 | GET //summary | NOTE |  | answered as /summary (200); spec silent on normalization |
| AC-1.19 | scan unknown release one day back | NOTE |  | stage 4 (AC-4.11 late scans): 409 {"error":{"code":"unknown_release","message":"libz 9.9.9 has not been released"}} |
| AC-1.30 | windows order in record for input [5,1] | NOTE |  | returned [5, 1] (spec gives no order; not a failure) |
| AC-1.39 | section 14 policy comparison | NOTE |  | skipped: no --baseline-base given |

## All checks

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-1.1 | releases/advisories/plans/tokens/changes never change what runs | PASS | {'d1': {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [0, 3], 'packages': [{'package': 'libz', 'version': '1.1.0'}], 'last_scan_day': 7}}, 'd2': {'deployment': {'deployment_id': 'd2', 'team_id': 't1', 'criticality': 5, 'wi... | {'d1': {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [2], 'packages': [{'package': 'libz', 'version': '1.1.0'}], 'last_scan_day': 7}}, 'd2': {'deployment': {'deployment_id': 'd2', 'team_id': 't1', 'criticality': 5, 'windo... |
| AC-1.1 | state == model: after advisory A2 (no ranges bound) + plan | PASS | equal |  |
| AC-1.1 | covered by 4 random worlds (state == model) | PASS |  |  |
| AC-1.2 | state == model: scan with no advisory -> no exposure | PASS | equal |  |
| AC-1.2 | state == model: advisory publication opens d1/A1 opened 2 fix_by 32 | PASS | equal |  |
| AC-1.2 | state == model: scan opens d2/A1 opened 3 | PASS | equal |  |
| AC-1.2 | state == model: version change inside range keeps opened_day/fix_by, shows new version | PASS | equal |  |
| AC-1.2 | state == model: scan to fixed version closes d1/A1 | PASS | equal |  |
| AC-1.2 | state == model: package removed -> closed | PASS | equal |  |
| AC-1.2 | seed 1: 300 random ops, 55 state comparisons, 59 plans: all == model, all plans legal and full | PASS |  |  |
| AC-1.2 | seed 2: 300 random ops, 53 state comparisons, 50 plans: all == model, all plans legal and full | PASS |  |  |
| AC-1.2 | seed 3: 300 random ops, 54 state comparisons, 56 plans: all == model, all plans legal and full | PASS |  |  |
| AC-1.2 | seed 4: 300 random ops, 52 state comparisons, 58 plans: all == model, all plans legal and full | PASS |  |  |
| AC-1.3 | slots 0: legality (windows, runs, released, newer, <= slots, 1 per pair) | PASS | no violation | [] |
| AC-1.3 | day 7 (mod 0) slots 1: legality (windows, runs, released, newer, <= slots, 1 per pair) | PASS | no violation | [] |
| AC-1.3 | day 8 (mod 1) slots 1000: legality (windows, runs, released, newer, <= slots, 1 per pair) | PASS | no violation | [] |
| AC-1.3 | day 10 (mod 3) slots 1000: legality (windows, runs, released, newer, <= slots, 1 per pair) | PASS | no violation | [] |
| AC-1.3 | day 17 after d2 windows -> [3]: legality (windows, runs, released, newer, <= slots, 1 per pair) | PASS | no violation | [] |
| AC-1.3 | day 21 (mod 0) after d3 windows -> [5]: legality (windows, runs, released, newer, <= slots, 1 per pair) | PASS | no violation | [] |
| AC-1.3 | seed 1: 59 random plans legal | PASS |  |  |
| AC-1.3 | seed 2: 50 random plans legal | PASS |  |  |
| AC-1.3 | seed 3: 56 random plans legal | PASS |  |  |
| AC-1.3 | seed 4: 58 random plans legal | PASS |  |  |
| AC-1.4 | slots 0: fullness (no unused slot could close an exposure) | PASS | no violation | [] |
| AC-1.4 | day 7 (mod 0) slots 1: fullness (no unused slot could close an exposure) | PASS | no violation | [] |
| AC-1.4 | slots 1 with closable exposures -> exactly 1 upgrade | PASS | 1 | {'day': 7, 'slots': 1, 'upgrades': [{'deployment_id': 'd3', 'package': 'libz', 'version': '1.10.0'}]} |
| AC-1.4 | day 8 (mod 1) slots 1000: fullness (no unused slot could close an exposure) | PASS | no violation | [] |
| AC-1.4 | day 10 (mod 3) slots 1000: fullness (no unused slot could close an exposure) | PASS | no violation | [] |
| AC-1.4 | ssl upgrades (cannot close A3: every version inside) | NOTE |  | 0 ssl upgrades |
| AC-1.4 | day 17 after d2 windows -> [3]: fullness (no unused slot could close an exposure) | PASS | no violation | [] |
| AC-1.4 | day 21 (mod 0) after d3 windows -> [5]: fullness (no unused slot could close an exposure) | PASS | no violation | [] |
| AC-1.4 | seed 1: 59 random plans full | PASS |  |  |
| AC-1.4 | seed 2: 50 random plans full | PASS |  |  |
| AC-1.4 | seed 3: 56 random plans full | PASS |  |  |
| AC-1.4 | seed 4: 58 random plans full | PASS |  |  |
| AC-1.5 | change does not move fix_by / opened_day | PASS | [{'deployment_id': 'd3', 'advisory_id': 'A1', 'package': 'libz', 'version': '1.0.0', 'opened_day': 7, 'fix_by': 37, 'exploited': False, 'overdue': False}] | [{'deployment_id': 'd3', 'advisory_id': 'A1', 'package': 'libz', 'version': '1.0.0', 'opened_day': 7, 'fix_by': 37, 'exploited': False, 'overdue': False}] |
| AC-1.5 | state == model: re-exposed -> new exposure opened 6 fix_by 36 | PASS | equal |  |
| AC-1.5 | state == model: change -> fix_by unchanged | PASS | equal |  |
| AC-1.5 | covered by 4 random worlds (state == model) | PASS |  |  |
| AC-1.6 | 30 concurrent same-key releases -> one identical 201 each | PASS | 1 distinct 201 | [(201, '{"release":{"ecosystem":"plain","package":"cc","version":"1.0.0","day":1,"requires":[]}}')] |
| AC-1.6 | exactly one release made (new key -> already_released) | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.6 | 30 concurrent same release, different keys -> one 201, rest already_released | PASS | {201: 1, 409: 29} | {409: 29, 201: 1} |
| AC-1.6 | 30 concurrent same advisory_id -> one 201, rest already_exists | PASS | {201: 1, 409: 29} | {409: 29, 201: 1} |
| AC-1.6 | 30 concurrent exploited -> one 200, rest already_exploited | PASS | {200: 1, 409: 29} | {200: 1, 409: 29} |
| AC-1.6 | 30 concurrent plans same day -> one 201, rest already_planned | PASS | {201: 1, 409: 29} | {201: 1, 409: 29} |
| AC-1.6 | 30 concurrent same-key plans -> identical 201s | PASS | 1 | [(201, '{"plan":{"day":3,"slots":5,"upgrades":[]}}')] |
| AC-1.6 | 30 concurrent same-key scans -> identical 200s | PASS | 1 | [(200, '{"deployment":{"deployment_id":"d2","team_id":"t1","criticality":1,"windows":[1],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":3}}')] |
| AC-1.6 | 20 concurrent grants of one token -> one 200, rest token_taken | PASS | {200: 1, 409: 19} | {200: 1, 409: 19} |
| AC-1.6 | 20 concurrent rotations of t1 -> all 200, exactly one token works afterwards | PASS | 20 ok, 1 works | (20, 1) |
| AC-1.6 | state == model after races | PASS | equal |  |
| AC-1.6 | 100 concurrent releases -> all 201 | PASS | 100 | 100 |
| AC-1.6 | 110 concurrent scans/changes/advisories at one day -> all 2xx | PASS | all 2xx | [] |
| AC-1.6 | after concurrent mixed load: exposures + summary == model | PASS | equal |  |
| AC-1.6 | 50 concurrent days: refusals are stale_time with a higher accepted day; summary day = max | PASS | 52 | ([], {'day': 52, 'open_exposures': 257, 'overdue': 118, 'exploited_open': 0, 'risk': 129955}) |
| AC-1.9 | health after SIGKILL restart within 60 s | PASS | <= 60 s | 1.7698606379562989 |
| AC-1.11 | pre-kill state == model | PASS | equal |  |
| AC-1.11 | after SIGKILL: exposures, summary, deployments, advisories unchanged | PASS | equal | ({'day': 40, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 33610}, {'day': 40, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 33610}) |
| AC-1.11 | after SIGKILL: plan replay -> 201 same plan | PASS | {'plan': {'day': 7, 'slots': 2, 'upgrades': [{'deployment_id': 'd1', 'package': 'libz', 'version': '2.0.0'}, {'deployment_id': 'd3', 'package': 'ssl', 'version': '1.5.0'}]}} | 201 {"plan":{"day":7,"slots":2,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"2.0.0"},{"deployment_id":"d3","ecosystem":"plain","package":"ssl","version":"1.5.0"}]}} |
| AC-1.11 | after SIGKILL: release replay -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"2.1.0","day":12,"requires":[]}} |
| AC-1.11 | after SIGKILL: tokens replay -> 200 | PASS | 200 | 200 {"token":{"team_id":"t1","day":12}} |
| AC-1.11 | after SIGKILL: refusal replay -> 409 unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"nope 1.0.0 has not been released"}} |
| AC-1.11 | after SIGKILL: stale day still refused | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 39 is before the latest accepted day 40"}} |
| AC-1.11 | after SIGKILL: plan for the current day 40 -> 201 | PASS | 201 | 201 {"plan":{"day":40,"slots":0,"upgrades":[]}} |
| AC-1.11 | after SIGKILL: day 40 now planned -> already_planned | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-1.11 | after SIGKILL: released version still released | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.11 | after SIGKILL: replaced t1 token -> 401 | PASS | 401 | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.11 | after SIGKILL: new t1 token -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"},{"ecosystem":"plain","package":"ssl","version":"1.0.0"}],"last_scan_day":2}} |
| AC-1.11 | after SIGKILL: old t1 token still taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.11 | kill right after 201 #0: restarted | PASS | <= 60 s | 1.5194209510227665 |
| AC-1.11 | kill right after 201 #0: release kept | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.11 | kill right after 201 #0: replay kept | PASS | 201 {"release":{"ecosystem":"plain","package":"burst","version":"1.0.0","day":41,"requires":[]}} | 201 {"release":{"ecosystem":"plain","package":"burst","version":"1.0.0","day":41,"requires":[]}} |
| AC-1.11 | kill right after 201 #0: highest day kept | PASS | 41 | {'day': 41, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 33610} |
| AC-1.11 | kill right after 201 #1: restarted | PASS | <= 60 s | 1.771508948004339 |
| AC-1.11 | kill right after 201 #1: release kept | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.11 | kill right after 201 #1: replay kept | PASS | 201 {"release":{"ecosystem":"plain","package":"burst","version":"1.0.1","day":42,"requires":[]}} | 201 {"release":{"ecosystem":"plain","package":"burst","version":"1.0.1","day":42,"requires":[]}} |
| AC-1.11 | kill right after 201 #1: highest day kept | PASS | 42 | {'day': 42, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 33610} |
| AC-1.11 | kill right after 201 #2: restarted | PASS | <= 60 s | 1.5201856340281665 |
| AC-1.11 | kill right after 201 #2: release kept | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.11 | kill right after 201 #2: replay kept | PASS | 201 {"release":{"ecosystem":"plain","package":"burst","version":"1.0.2","day":43,"requires":[]}} | 201 {"release":{"ecosystem":"plain","package":"burst","version":"1.0.2","day":43,"requires":[]}} |
| AC-1.11 | kill right after 201 #2: highest day kept | PASS | 43 | {'day': 43, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 33610} |
| AC-1.11 | kill right after scan: deployment record kept | PASS | {'deployment': {'deployment_id': 'd2', 'team_id': 't1', 'criticality': 4, 'windows': [3, 5], 'packages': [{'package': 'libz', 'version': '2.0.0'}], 'last_scan_day': 50}} | 200 {"deployment":{"deployment_id":"d2","team_id":"t1","criticality":4,"windows":[3,5],"packages":[{"ecosystem":"plain","package":"libz","version":"2.0.0"}],"last_scan_day":50}} |
| AC-1.11 | kill right after plan: day still planned | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-1.11 | after all kills: state == model | PASS | equal |  |
| AC-1.12 | release day missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.12 | release day -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-1.12 | release day 1.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.12 | release day "3" -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.12 | release day true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.12 | release day null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.12 | advisory day -1 -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-1.12 | exploited day -1 -> 404 | PASS | 404 | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.12 | scan day -1 -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-1.12 | change day -1 -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-1.12 | tokens day -1 -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-1.12 | plan day -1 -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-1.12 | scan without day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.12 | change without day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.12 | tokens without day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.12 | plan without day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.12 | day equal to highest accepted -> accepted | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.2.0","day":5,"requires":[]}} |
| AC-1.12 | day below highest -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 4 is before the latest accepted day 5"}} |
| AC-1.12 | stale request changed nothing (release then accepted) | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.3.0","day":5,"requires":[]}} |
| AC-1.12 | 409 already_released at day 50 | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.12 | 422 at day 60 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.12 | 404 unknown team at day 70 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"team not found"}} |
| AC-1.12 | 403 at day 80 | PASS | 403 | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.12 | 404 unknown advisory at day 90 | PASS | 404 | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.12 | 409 unknown_release at day 95 | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"libz 8.8.8 has not been released"}} |
| AC-1.12 | refusals did not raise the highest day (summary day 5) | PASS | 5 | 200 {"day":5,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} |
| AC-1.12 | day 6 accepted after refused higher days | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.4.0","day":6,"requires":[]}} |
| AC-1.12 | stale release -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.12 | stale advisory -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.12 | stale exploited -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.12 | scan one day back | NOTE |  | stage 4 (AC-4.11 late scan, changes nothing now): 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.1.0"}],"last_scan_day":10}} |
| AC-1.12 | stale change -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.12 | stale tokens -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.12 | stale plan -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.12 | stale requests changed nothing (snapshot equal) | PASS | equal | differs |
| AC-1.12 | stale token change did not rotate t1's token | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.1.0"}],"last_scan_day":10}} |
| AC-1.12 | stale advisory not created | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.13 | day 8 (mod 1) slots 1000: POST /plans day 8 slots 1000 -> 201 | PASS | 201 | 201 {"plan":{"day":8,"slots":1000,"upgrades":[{"deployment_id":"d3","ecosystem":"plain","package":"libz","version":"1.10.0"},{"deployment_id":"d2","ecosystem":"plain","package":"libz","version":"1.10.0"}]}} |
| AC-1.13 | day 8: only d2 and d3 (windows include 1) | PASS | ['d2', 'd3'] | ['d2', 'd3'] |
| AC-1.13 | day 10 (mod 3) slots 1000: POST /plans day 10 slots 1000 -> 201 | PASS | 201 | 201 {"plan":{"day":10,"slots":1000,"upgrades":[{"deployment_id":"d3","ecosystem":"plain","package":"libz","version":"1.10.0"},{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"1.10.0"},{"deployment_id":"d4","ecosystem":"plain","package":"li... |
| AC-1.13 | day 10: d1, d3, d4 | PASS | ['d1', 'd3', 'd4'] | ['d1', 'd3', 'd4'] |
| AC-1.14 | valid version '0.0.0' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"0.0.0","day":0,"requires":[]}} |
| AC-1.14 | valid version '1.10.0' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.10.0","day":0,"requires":[]}} |
| AC-1.14 | valid version '999999999.999999999.999999999' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"999999999.999999999.999999999","day":0,"requires":[]}} |
| AC-1.14 | valid version '10.0.0' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"10.0.0","day":0,"requires":[]}} |
| AC-1.14 | valid version '0.0.1' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"0.0.1","day":0,"requires":[]}} |
| AC-1.14 | release version '01.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.00.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.00' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version 'v1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version ' 1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.0 ' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.0\n' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.0-rc1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.0+b1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '-1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '+1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1..0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1000000000.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '0.1000000000.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.x' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1_0.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '١.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.0\x00' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.0.0.' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '.1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1. 0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1,0,0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '0x1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version '1.-0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version 1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version None -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version ['1.0.0'] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | release version 1.0 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | scan version '01.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | advisory range introduced '01.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-1.14 | advisory range fixed '01.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed must be a plain version"}} |
| AC-1.14 | scan version '1.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | advisory range introduced '1.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-1.14 | advisory range fixed '1.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed must be a plain version"}} |
| AC-1.14 | scan version 'v1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | advisory range introduced 'v1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-1.14 | advisory range fixed 'v1.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed must be a plain version"}} |
| AC-1.14 | scan version '1.0.0\n' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | advisory range introduced '1.0.0\n' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-1.14 | advisory range fixed '1.0.0\n' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed must be a plain version"}} |
| AC-1.14 | scan version '1_0.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | advisory range introduced '1_0.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-1.14 | advisory range fixed '1_0.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed must be a plain version"}} |
| AC-1.14 | scan version '١.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.14 | advisory range introduced '١.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-1.14 | advisory range fixed '١.0.0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed must be a plain version"}} |
| AC-1.14 | 1.9.0 inside [null,1.10.0) and 1.10.0 outside (numeric compare) | PASS | [('d1', 'A1')] | [('d1', 'A1')] |
| AC-1.14 | plan upgrades d1 libz to a numerically newer version (oracle) | PASS | legal & full | [{'deployment_id': 'd1', 'package': 'libz', 'version': '999999999.999999999.999999999'}] |
| AC-1.14 | d1 upgrade is not 1.2.0 (string order bug) | PASS | not 1.2.0 | ['999999999.999999999.999999999'] |
| AC-1.14 | 9-digit versions compare as numbers (state == model) | PASS | equal |  |
| AC-1.15 | advisory range missing fixed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed is required"}} |
| AC-1.15 | advisory range missing introduced -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced is required"}} |
| AC-1.15 | advisory range extra key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range has unknown field x"}} |
| AC-1.15 | advisory introduced == fixed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be older than range.fixed"}} |
| AC-1.15 | advisory introduced > fixed (1.10.0 vs 1.9.0) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be older than range.fixed"}} |
| AC-1.15 | advisory ranges empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must hold 1 to 10 items"}} |
| AC-1.15 | advisory 11 ranges -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must hold 1 to 10 items"}} |
| AC-1.15 | advisory range not an object -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range must be an object"}} |
| AC-1.15 | advisory ranges not a list -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must be a list"}} |
| AC-1.15 | advisory ranges null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must be a list"}} |
| AC-1.15 | advisory introduced number -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-1.15 | advisory with 10 ranges -> 201 | PASS | 201 | 201 {"advisory":{"advisory_id":"R10","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":null},{"introduced":null,"fixed":null},{"introduced":null,"fixed":null},{"introduced":null,"fixed":null},{"introduced":null,"fixed":null},{"introduce... |
| AC-1.15 | introduced 1.9.0 < fixed 1.10.0 (numeric) -> 201 | PASS | 201 | 201 {"advisory":{"advisory_id":"R11","ecosystem":"plain","package":"libz","ranges":[{"introduced":"1.9.0","fixed":"1.10.0"}],"severity":50,"likelihood":10,"published_day":0,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.15 | introduced inclusive, fixed exclusive, second range open-ended | PASS | [('d1', 'R12'), ('d3', 'R12')] | [('d1', 'R12'), ('d3', 'R12')] |
| AC-1.15 | state equals model after range scenario | PASS | equal |  |
| AC-1.16 | reset with 64-char ids and . : _ - in ids -> 204 | PASS | 204 | 204  |
| AC-1.16 | 64-char deployment id readable | PASS | 200 | 200 {"deployment":{"deployment_id":"DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD","team_id":"TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT","criticality":1,"windows":[6],"packages":[],"last_scan_day":null}} |
| AC-1.16 | package name 'Libz' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name '-libz' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name 'lib_z' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name 'lib z' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name 'libz\n' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name 'lïbz' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name 'lib.z' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name 5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.16 | package name 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.16 | package name '0' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"0","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.16 | package name 'a-' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"a-","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.16 | package name '9-x' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"9-x","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.16 | package name 'z9' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"z9","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.16 | package name 'a-b' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"a-b","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.16 | package name 'a1' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"a1","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.16 | package name 'b' -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"b","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.16 | advisory_id '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.16 | advisory_id 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.16 | advisory_id 'A 1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.16 | advisory_id 'A/1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.16 | advisory_id 'A#1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.16 | advisory_id 'Ä1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.16 | advisory_id 'A1\n' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.16 | advisory_id 'A?1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.16 | advisory_id 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX' -> 201 | PASS | 201 | 201 {"advisory":{"advisory_id":"XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX","ecosystem":"plain","package":"z9","ranges":[{"introduced":null,"fixed":"2.0.0"}],"severity":50,"likelihood":100,"published_day":0,"exploited_day":null,"amended_d... |
| AC-1.16 | advisory_id 'A.b:c_d-e' -> 201 | PASS | 201 | 201 {"advisory":{"advisory_id":"A.b:c_d-e","ecosystem":"plain","package":"z9","ranges":[{"introduced":null,"fixed":"2.0.0"}],"severity":50,"likelihood":100,"published_day":0,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.16 | GET advisory with . : _ - in id | PASS | 200 | 200 {"advisory":{"advisory_id":"A.b:c_d-e","ecosystem":"plain","package":"z9","ranges":[{"introduced":null,"fixed":"2.0.0"}],"severity":50,"likelihood":100,"published_day":0,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.16 | exposures ordered by deployment_id then advisory_id, plain string order | PASS | [('10', 'A.b:c_d-e'), ('10', 'A10'), ('10', 'A9'), ('10', 'B'), ('10', 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX'), ('10', '_'), ('10', 'a'), ('9', 'A.b:c_d-e'), ('9', 'A10'), ('9', 'A9'), ('9', 'B'), ('9', 'XXXXXXXXXXXXXXXXXXXXXXXXXXXX... | [('10', 'A.b:c_d-e'), ('10', 'A10'), ('10', 'A9'), ('10', 'B'), ('10', 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX'), ('10', '_'), ('10', 'a'), ('9', 'A.b:c_d-e'), ('9', 'A10'), ('9', 'A9'), ('9', 'B'), ('9', 'XXXXXXXXXXXXXXXXXXXXXXXXXXXX... |
| AC-1.16 | deployment packages in plain string order (a-b < a1 < b < z9) | PASS | ['a-b', 'a1', 'b', 'z9'] | ['a-b', 'a1', 'b', 'z9'] |
| AC-1.17 | GET /health without token -> 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '//[': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '//a:b@': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '//:99999': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '//[::1': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '*': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target 'http://x/health': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/%': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/%zz': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/deployments/%FF': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/deployments/%E0%A4%A': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/health?%': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/exposures?limit=%zz': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/?': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '//': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/deployments/d1/../../health': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '/advisories/%2e%2e': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after request target '\\health': service still answers /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after body deeply nested arrays: /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after body deeply nested objects: /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after body invalid UTF-8: /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after body NUL bytes: /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after two Authorization headers: /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after bad Content-Length: /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.17 | after non-ASCII Idempotency-Key: /health 200 | PASS | 200 | 200 {"status":"ok"} |
| AC-1.18 | reset criticality 3.0 (float) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be an integer"}} |
| AC-1.18 | release day 2.0 (float) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.18 | POST /releases malformed JSON -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /releases list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /releases null body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /releases string body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /releases empty body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /releases unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field extra"}} |
| AC-1.18 | POST /releases missing package -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.package is required"}} |
| AC-1.18 | POST /releases package wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.18 | POST /releases missing version -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.version is required"}} |
| AC-1.18 | POST /releases version wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.18 | POST /releases missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.18 | POST /releases day wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.18 | POST /advisories malformed JSON -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /advisories list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /advisories null body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /advisories string body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /advisories empty body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /advisories unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field extra"}} |
| AC-1.18 | POST /advisories missing advisory_id -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.advisory_id is required"}} |
| AC-1.18 | POST /advisories advisory_id wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-1.18 | POST /advisories missing package -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.package is required"}} |
| AC-1.18 | POST /advisories package wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-1.18 | POST /advisories missing ranges -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.ranges is required"}} |
| AC-1.18 | POST /advisories ranges wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must be a list"}} |
| AC-1.18 | POST /advisories missing severity -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.severity is required"}} |
| AC-1.18 | POST /advisories severity wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be an integer"}} |
| AC-1.18 | POST /advisories missing likelihood -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.likelihood is required"}} |
| AC-1.18 | POST /advisories likelihood wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"likelihood must be an integer"}} |
| AC-1.18 | POST /advisories missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.18 | POST /advisories day wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.18 | POST /advisories/A1/exploited malformed JSON -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /advisories/A1/exploited list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /advisories/A1/exploited null body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /advisories/A1/exploited string body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /advisories/A1/exploited empty body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /advisories/A1/exploited unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field extra"}} |
| AC-1.18 | POST /advisories/A1/exploited missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.18 | POST /advisories/A1/exploited day wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.18 | POST /deployments/d1/scans malformed JSON -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /deployments/d1/scans list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /deployments/d1/scans null body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /deployments/d1/scans string body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /deployments/d1/scans empty body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /deployments/d1/scans unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field extra"}} |
| AC-1.18 | POST /deployments/d1/scans missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.18 | POST /deployments/d1/scans day wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.18 | POST /deployments/d1/scans missing packages -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.packages is required"}} |
| AC-1.18 | POST /deployments/d1/scans packages wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"packages must be a list"}} |
| AC-1.18 | POST /deployments/d1/changes malformed JSON -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /deployments/d1/changes list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /deployments/d1/changes null body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /deployments/d1/changes string body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /deployments/d1/changes empty body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /deployments/d1/changes unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field extra"}} |
| AC-1.18 | POST /deployments/d1/changes missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.18 | POST /deployments/d1/changes day wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.18 | POST /tokens malformed JSON -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /tokens list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /tokens null body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /tokens string body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /tokens empty body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /tokens unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field extra"}} |
| AC-1.18 | POST /tokens missing team_id -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"name exactly one of team_id and role"}} |
| AC-1.18 | POST /tokens team_id wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team_id must be a valid id"}} |
| AC-1.18 | POST /tokens missing token -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.token is required"}} |
| AC-1.18 | POST /tokens token wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"token must be a non-empty string"}} |
| AC-1.18 | POST /tokens missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.18 | POST /tokens day wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.18 | POST /plans malformed JSON -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /plans list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /plans null body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /plans string body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.18 | POST /plans empty body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /plans unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field extra"}} |
| AC-1.18 | POST /plans missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-1.18 | POST /plans day wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-1.18 | POST /plans missing slots -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.slots is required"}} |
| AC-1.18 | POST /plans slots wrong type -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"slots must be an integer"}} |
| AC-1.18 | scan package entry unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package entry has unknown field x"}} |
| AC-1.18 | scan package entry missing version -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package entry.version is required"}} |
| AC-1.18 | scan package entry not object -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package entry must be an object"}} |
| AC-1.18 | advisory range unknown field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range has unknown field extra"}} |
| AC-1.18 | POST /advisories/nope/exploited (feed) unknown id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.18 | GET /advisories/nope (ops) unknown id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.18 | POST /deployments/nope/scans (scanner) unknown id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.18 | POST /deployments/nope/changes (ops) unknown id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.18 | GET /deployments/nope (ops) unknown id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.18 | GET /deployments/nope (t1) unknown id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.18 | refused advisory not created | PASS | 404 | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.18 | state unchanged by refusals (== model) | PASS | equal |  |
| AC-1.18 | request target '//[' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '//a:b@' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '//:99999' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '//[::1' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '*' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target 'http://x/health' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '/%' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '/%zz' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '/deployments/%FF' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '/deployments/%E0%A4%A' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '/health?%' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 200 {"status":"ok"} |
| AC-1.18 | request target '/exposures?limit=%zz' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.18 | request target '/?' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '//' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '/deployments/d1/../../health' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | request target '/advisories/%2e%2e' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.18 | request target '\\health' -> a 4xx answer, not a crash/5xx | PASS | 4xx | 400  |
| AC-1.18 | GET //health: 404 or same as GET /health (never another route) | PASS | 404 or 200 {"status":"ok"} | 200 {"status":"ok"} |
| AC-1.18 | GET //health | NOTE |  | answered as /health (200); spec silent on normalization |
| AC-1.18 | GET //deployments/d1: 404 or same as GET /deployments/d1 (never another route) | PASS | 404 or 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows" | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[],"last_scan_day":null}} |
| AC-1.18 | GET //deployments/d1 | NOTE |  | answered as /deployments/d1 (200); spec silent on normalization |
| AC-1.18 | GET //summary: 404 or same as GET /summary (never another route) | PASS | 404 or 200 {"day":0,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} | 200 {"day":0,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} |
| AC-1.18 | GET //summary | NOTE |  | answered as /summary (200); spec silent on normalization |
| AC-1.18 | GET //d1/deployments/d1: 404 or same as GET /d1/deployments/d1 (never another route) | PASS | 404 or 404 {"error":{"code":"not_found","message":"path not found"}} | 404 {"error":{"code":"not_found","message":"path not found"}} |
| AC-1.18 | POST /releases body deeply nested arrays -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /releases body deeply nested objects -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /releases body invalid UTF-8 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | POST /releases body NUL bytes -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | two Authorization headers -> not a 5xx | PASS | <500 | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.18 | bad Content-Length -> not a 5xx | PASS | <500 | 400  |
| AC-1.18 | non-ASCII Idempotency-Key -> not a 5xx | PASS | <500 | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.18 | state == model after odd targets/bodies | PASS | equal |  |
| AC-1.19 | unknown token + bad body -> 401 first | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.19 | no token + unknown path id -> 401 first | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.19 | forbidden caller + unknown path id -> 403 before 404 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.19 | scanner POST changes on unknown id, bad body -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.19 | team POST changes own deployment -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.19 | unknown path id + bad body + no key -> 404 before 422 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.19 | exploited unknown advisory + bad body -> 404 before 422 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.19 | changes unknown deployment + invalid criticality -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.19 | used key + invalid body -> 422 (not reuse) | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-1.19 | missing key + stale day -> 422 before stale_time | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.19 | reused key, different body, stale day -> 409 idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-1.19 | replay of an earlier request after day moved on -> first response (201) | PASS | 201 release 1.1.0 day 5 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.1.0","day":5,"requires":[]}} |
| AC-1.19 | duplicate release at stale day -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.19 | tokens unknown team at stale day -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.19 | tokens taken token at stale day -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.19 | scan unknown release one day back | NOTE |  | stage 4 (AC-4.11 late scans): 409 {"error":{"code":"unknown_release","message":"libz 9.9.9 has not been released"}} |
| AC-1.19 | advisory already_exists at stale day -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.19 | exploited twice at stale day -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-1.19 | plan for planned day that is stale -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 10 is before the latest accepted day 11"}} |
| AC-1.19 | plan at current day -> 201 | PASS | 201 | 201 {"plan":{"day":11,"slots":1,"upgrades":[]}} |
| AC-1.19 | second plan at current day -> already_planned | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-1.19 | GET /exposures?deployment_id=nope&limit=0: unknown deployment_id + limit 0 -> 422 (A9) | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.19 | GET /exposures?deployment_id=nope&after=bad: unknown deployment_id + bad after -> 422 (A9) | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.19 | GET /exposures?deployment_id=nope: unknown deployment_id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.19 | GET /exposures?deployment_id=bad%20id%21: deployment_id not matching id pattern -> 404 (A9) | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.19 | other team's deployment_id + limit 501 -> 422 (A9) | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.20 | valid reset -> 204 | PASS | 204 | 204 |
| AC-1.20 | invalid reset (malformed JSON) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.20 | invalid reset (body is a list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.20 | invalid reset (body is null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-1.20 | invalid reset (missing teams) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.teams is required"}} |
| AC-1.20 | invalid reset (missing deployments) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.deployments is required"}} |
| AC-1.20 | invalid reset (missing feed_token) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.feed_token is required"}} |
| AC-1.20 | invalid reset (missing scanner_token) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.scanner_token is required"}} |
| AC-1.20 | invalid reset (missing ops_token) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.ops_token is required"}} |
| AC-1.20 | invalid reset (extra top-level field) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field extra"}} |
| AC-1.20 | invalid reset (teams not a list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"teams must be a list"}} |
| AC-1.20 | invalid reset (team extra field) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team has unknown field x"}} |
| AC-1.20 | invalid reset (team missing token) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team.token is required"}} |
| AC-1.20 | invalid reset (team token empty) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team token must be a non-empty string"}} |
| AC-1.20 | invalid reset (team token not string) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team token must be a non-empty string"}} |
| AC-1.20 | invalid reset (team_id empty) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team_id must be a valid id"}} |
| AC-1.20 | invalid reset (team_id with space) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team_id must be a valid id"}} |
| AC-1.20 | invalid reset (team_id 65 chars) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team_id must be a valid id"}} |
| AC-1.20 | invalid reset (duplicate team_id) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team_id must be unique"}} |
| AC-1.20 | invalid reset (two teams same token) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"tokens must be unique"}} |
| AC-1.20 | invalid reset (team token == feed_token) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"tokens must be unique"}} |
| AC-1.20 | invalid reset (ops_token == scanner_token) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"tokens must be unique"}} |
| AC-1.20 | invalid reset (feed_token empty) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"feed_token must be a non-empty string"}} |
| AC-1.20 | invalid reset (ops_token not string) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ops_token must be a non-empty string"}} |
| AC-1.20 | invalid reset (deployment extra field) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment has unknown field x"}} |
| AC-1.20 | invalid reset (deployment missing windows) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment.windows is required"}} |
| AC-1.20 | invalid reset (deployment unknown team) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment team nope is not a listed team"}} |
| AC-1.20 | invalid reset (duplicate deployment_id) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment_id must be unique"}} |
| AC-1.20 | invalid reset (deployment_id with /) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment_id must be a valid id"}} |
| AC-1.20 | invalid reset (deployment_id 65 chars) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment_id must be a valid id"}} |
| AC-1.20 | invalid reset (criticality 0) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be between 1 and 5"}} |
| AC-1.20 | invalid reset (criticality 6) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be between 1 and 5"}} |
| AC-1.20 | invalid reset (criticality string) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be an integer"}} |
| AC-1.20 | invalid reset (criticality true) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be an integer"}} |
| AC-1.20 | invalid reset (criticality 2.5) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be an integer"}} |
| AC-1.20 | invalid reset (criticality null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be an integer"}} |
| AC-1.20 | invalid reset (windows empty) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows must hold 1 to 7 items"}} |
| AC-1.20 | invalid reset (windows [7]) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows item must be between 0 and 6"}} |
| AC-1.20 | invalid reset (windows [-1]) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows item must be between 0 and 6"}} |
| AC-1.20 | invalid reset (windows duplicate) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows must be distinct"}} |
| AC-1.20 | invalid reset (windows [true]) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows item must be an integer"}} |
| AC-1.20 | invalid reset (windows string) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows must be a list"}} |
| AC-1.20 | invalid resets change nothing: summary day still 5 | PASS | day 5 | 200 {"day":5,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} |
| AC-1.20 | invalid resets change nothing: d1 still runs libz | PASS | {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [0, 3], 'packages': [{'package': 'libz', 'version': '1.0.0'}], 'last_scan_day': 5}} | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":5}} |
| AC-1.20 | invalid resets change nothing: release still exists | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.20 | after reset old ops token -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.20 | after reset summary is day 0 and empty | PASS | all zero | 200 {"day":0,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} |
| AC-1.20 | after reset releases gone, day 0 accepted | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.20 | after reset scans gone (last_scan_day null) | PASS | null / [] | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[],"last_scan_day":null}} |
| AC-1.20 | after reset a token of the previous state is not 'taken' | PASS | 200 | 200 {"token":{"team_id":"t1","day":0}} |
| AC-1.20 | reset with no deployments | PASS | 204 | 204  |
| AC-1.20 | reset answers within 10 s | PASS | <10000 ms | 13 ms |
| AC-1.20 | reset body deeply nested arrays -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.20 | reset body deeply nested objects -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.20 | reset body invalid UTF-8 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.20 | reset body NUL bytes -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-1.21 | POST /releases no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /releases unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /releases token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /releases Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /releases empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | scanner POST /releases (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | ops POST /releases (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 POST /releases (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 POST /releases (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | POST /advisories no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /advisories unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /advisories token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /advisories Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /advisories empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | scanner POST /advisories (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | ops POST /advisories (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 POST /advisories (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 POST /advisories (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | POST /advisories/A0/exploited no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /advisories/A0/exploited unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /advisories/A0/exploited token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /advisories/A0/exploited Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /advisories/A0/exploited empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | scanner POST /advisories/A0/exploited (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | ops POST /advisories/A0/exploited (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 POST /advisories/A0/exploited (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 POST /advisories/A0/exploited (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | GET /advisories/A0 no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /advisories/A0 unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /advisories/A0 token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /advisories/A0 Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /advisories/A0 empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | feed GET /advisories/A0 (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | scanner GET /advisories/A0 (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 GET /advisories/A0 (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 GET /advisories/A0 (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | POST /deployments/d1/scans no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /deployments/d1/scans unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /deployments/d1/scans token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /deployments/d1/scans Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /deployments/d1/scans empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | feed POST /deployments/d1/scans (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | ops POST /deployments/d1/scans (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 POST /deployments/d1/scans (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 POST /deployments/d1/scans (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | GET /deployments/d1 no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /deployments/d1 unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /deployments/d1 token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /deployments/d1 Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /deployments/d1 empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | feed GET /deployments/d1 (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | scanner GET /deployments/d1 (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | POST /deployments/d1/changes no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /deployments/d1/changes unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /deployments/d1/changes token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /deployments/d1/changes Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /deployments/d1/changes empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | feed POST /deployments/d1/changes (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | scanner POST /deployments/d1/changes (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 POST /deployments/d1/changes (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 POST /deployments/d1/changes (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | GET /exposures no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /exposures unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /exposures token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /exposures Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /exposures empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | feed GET /exposures (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | scanner GET /exposures (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | POST /tokens no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /tokens unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /tokens token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /tokens Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /tokens empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | feed POST /tokens (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | scanner POST /tokens (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 POST /tokens (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 POST /tokens (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | POST /plans no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /plans unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /plans token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /plans Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | POST /plans empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | feed POST /plans (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | scanner POST /plans (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 POST /plans (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 POST /plans (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | GET /summary no Authorization -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /summary unknown bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /summary token without Bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /summary Basic scheme -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | GET /summary empty bearer -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.21 | feed GET /summary (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | scanner GET /summary (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t1 GET /summary (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | t2 GET /summary (body {}, no key) -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | ops GET /deployments/d1 -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[],"last_scan_day":null}} |
| AC-1.21 | t1 GET /deployments/d1 -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[],"last_scan_day":null}} |
| AC-1.21 | ops GET /exposures -> 200 | PASS | 200 | 200 {"exposures":[],"has_more":false} |
| AC-1.21 | t1 GET /exposures -> 200 | PASS | 200 | 200 {"exposures":[],"has_more":false} |
| AC-1.21 | ops GET /summary -> 200 | PASS | 200 | 200 {"day":0,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} |
| AC-1.21 | ops GET /advisories/A0 -> 200 | PASS | 200 | 200 {"advisory":{"advisory_id":"A0","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":50,"likelihood":100,"published_day":0,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.21 | GET /_test/export needs no token | PASS | 200 | 200 |
| AC-1.21 | t1 GET /summary -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | feed GET /summary -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.21 | scanner GET /summary -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-1.22 | t2 GET /deployments/d1 (other team's) -> 404 not 403 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.22 | team GET /exposures?deployment_id=<other team's> -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.22 | other team's deployment -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.22 | team filter on own deployment | PASS | 30 | 200 {"exposures":[{"deployment_id":"d03","advisory_id":"A00","ecosystem":"plain","package":"libz","version":"1.0.0","via |
| AC-1.22 | team filter on other team's deployment -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.22 | team t1 sees exactly its own exposures | PASS | 240 |  |
| AC-1.22 | team t2 sees exactly its own exposures | PASS | 120 |  |
| AC-1.22 | team t2 never sees t1 deployments | PASS | only d08..d11 | 200 {"exposures":[{"deployment_id":"d08","advisory_id":"A00","ecosystem":"plain","package":"libz","v |
| AC-1.23 | team token -> 200 {token:{team_id,day}} | PASS | {"token":{"team_id":"t1","day":2}} | 200 {"token":{"team_id":"t1","day":2}} |
| AC-1.23 | answer does not repeat the token | PASS | absent | {"token":{"team_id":"t1","day":2}} |
| AC-1.23 | old t1 token -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.23 | new t1 token reads own deployment | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[],"last_scan_day":null}} |
| AC-1.23 | new t1 token still isolated (other team's -> 404) | PASS | 404 | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.23 | role feed -> 200 {token:{role:feed,day}} (A1) | PASS | {"token":{"role":"feed","day":3}} | 200 {"token":{"role":"feed","day":3}} |
| AC-1.23 | feed answer does not repeat the token | PASS | absent | {"token":{"role":"feed","day":3}} |
| AC-1.23 | old feed token -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.23 | new feed token publishes | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.1.0","day":3,"requires":[]}} |
| AC-1.23 | role scanner -> 200 | PASS | 200 | 200 {"token":{"role":"scanner","day":3}} |
| AC-1.23 | old scanner token -> 401 | PASS | 401 | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.23 | new scanner token scans | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":3}} |
| AC-1.23 | tokens team_id and role -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"name exactly one of team_id and role"}} |
| AC-1.23 | tokens no target -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"name exactly one of team_id and role"}} |
| AC-1.23 | tokens role ops -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"role must be \"feed\" or \"scanner\""}} |
| AC-1.23 | tokens role team -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"role must be \"feed\" or \"scanner\""}} |
| AC-1.23 | tokens role Feed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"role must be \"feed\" or \"scanner\""}} |
| AC-1.23 | tokens role null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"role must be \"feed\" or \"scanner\""}} |
| AC-1.23 | tokens team_id null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"team_id must be a valid id"}} |
| AC-1.23 | tokens extra field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field x"}} |
| AC-1.23 | tokens feed field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field feed"}} |
| AC-1.23 | tokens empty token -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"token must be a non-empty string"}} |
| AC-1.23 | tokens token number -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"token must be a non-empty string"}} |
| AC-1.23 | tokens token null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"token must be a non-empty string"}} |
| AC-1.23 | tokens missing token -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"body.token is required"}} |
| AC-1.23 | tokens unknown team -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"team not found"}} |
| AC-1.23 | tokens ops token -> 409 token_taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.23 | tokens t2 current -> 409 token_taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.23 | tokens t1 replaced -> 409 token_taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.23 | tokens t1 current -> 409 token_taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.23 | tokens feed replaced -> 409 token_taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.23 | tokens scanner current -> 409 token_taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.23 | tokens feed current -> 409 token_taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.23 | role scanner given t1's replaced token -> token_taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.23 | t2 still uses its token after refusals | PASS | 200 | 200 {"exposures":[],"has_more":false} |
| AC-1.23 | token from a refused (404) request is still free | PASS | 200 | 200 {"token":{"team_id":"t2","day":3}} |
| AC-1.24 | release -> 201 exact body | PASS | 201 release | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.24 | same package+version -> already_released | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.24 | same version other package -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"zlib","version":"1.0.0","day":0,"requires":[]}} |
| AC-1.24 | same package other version -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.0.1","day":0,"requires":[]}} |
| AC-1.25 | advisory -> 201 exact body | PASS | {'advisory': {'advisory_id': 'A1', 'package': 'libz', 'ranges': [{'introduced': '1.0.0', 'fixed': '1.0.1'}], 'severity': 75, 'likelihood': 120, 'published_day': 3, 'exploited_day': None}} | 201 {"advisory":{"advisory_id":"A1","ecosystem":"plain","package":"libz","ranges":[{"introduced":"1.0.0","fixed":"1.0.1"}],"severity":75,"likelihood":120,"published_day":3,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.25 | known advisory_id -> already_exists | PASS | 409 already_exists | 409 {"error":{"code":"already_exists","message":"an advisory with this id already exists"}} |
| AC-1.25 | advisory for a package without releases -> 201 | PASS | 201 | 201 {"advisory":{"advisory_id":"A2","ecosystem":"plain","package":"never-released","ranges":[{"introduced":null,"fixed":null}],"severity":0,"likelihood":0,"published_day":3,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.25 | severity 100 likelihood 1000 -> 201 | PASS | 201 | 201 {"advisory":{"advisory_id":"A3","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":"1.0.0"}],"severity":100,"likelihood":1000,"published_day":3,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.25 | advisory severity -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be between 0 and 100"}} |
| AC-1.25 | advisory severity 101 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be between 0 and 100"}} |
| AC-1.25 | advisory severity 50.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be an integer"}} |
| AC-1.25 | advisory severity true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be an integer"}} |
| AC-1.25 | advisory likelihood -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"likelihood must be between 0 and 1000"}} |
| AC-1.25 | advisory likelihood 1001 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"likelihood must be between 0 and 1000"}} |
| AC-1.25 | advisory likelihood '5' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"likelihood must be an integer"}} |
| AC-1.25 | advisory severity null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be an integer"}} |
| AC-1.25 | publication opened exposures on all 8 deployments (opened_day = 4) | PASS | 64 | 64 |
| AC-1.26 | exploited -> 200 advisory with exploited_day | PASS | {'advisory': {'advisory_id': 'A1', 'package': 'libz', 'ranges': [{'introduced': '1.0.0', 'fixed': '1.0.1'}], 'severity': 75, 'likelihood': 120, 'published_day': 3, 'exploited_day': 9}} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"plain","package":"libz","ranges":[{"introduced":"1.0.0","fixed":"1.0.1"}],"severity":75,"likelihood":120,"published_day":3,"exploited_day":9,"amended_day":null,"withdrawn_day":null}} |
| AC-1.26 | exploited again -> already_exploited | PASS | 409 already_exploited | 409 {"error":{"code":"already_exploited","message":"the advisory is already flagged exploited"}} |
| AC-1.26 | exploited unknown -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.26 | exploited extra field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field x"}} |
| AC-1.27 | GET advisory (ops) -> 200 same record | PASS | {'advisory': {'advisory_id': 'A1', 'package': 'libz', 'ranges': [{'introduced': '1.0.0', 'fixed': '1.0.1'}], 'severity': 75, 'likelihood': 120, 'published_day': 3, 'exploited_day': 9}} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"plain","package":"libz","ranges":[{"introduced":"1.0.0","fixed":"1.0.1"}],"severity":75,"likelihood":120,"published_day":3,"exploited_day":9,"amended_day":null,"withdrawn_day":null}} |
| AC-1.27 | GET advisory never exploited -> exploited_day null | PASS | {'advisory_id': 'A2', 'package': 'never-released', 'ranges': [{'introduced': None, 'fixed': None}], 'severity': 0, 'likelihood': 0, 'published_day': 3, 'exploited_day': None} | 200 {"advisory":{"advisory_id":"A2","ecosystem":"plain","package":"never-released","ranges":[{"introduced":null,"fixed":null}],"severity":0,"likelihood":0,"published_day":3,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.27 | GET advisory unknown -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.28 | scan -> 200 {deployment} with packages in package order | PASS | {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [0, 3], 'packages': [{'package': 'abc', 'version': '2.0.0'}, {'package': 'libz', 'version': '1.0.0'}, {'package': 'zz', 'version': '0.0.1'}], 'last_scan_day': 4}} | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"abc","version":"2.0.0"},{"ecosystem":"plain","package":"libz","version":"1.0.0"},{"ecosystem":"plain","package":"zz","version":"0... |
| AC-1.28 | scan replaces everything (only libz 1.1.0) | PASS | libz 1.1.0, day 5 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.1.0"}],"last_scan_day":5}} |
| AC-1.28 | package listed twice (same version) -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"package libz is listed twice"}} |
| AC-1.28 | package listed twice (two versions) -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"package libz is listed twice"}} |
| AC-1.28 | unreleased version of released package -> unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"libz 9.0.0 has not been released"}} |
| AC-1.28 | unreleased package -> unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"nope 1.0.0 has not been released"}} |
| AC-1.28 | version released only for another package -> unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"abc 1.0.0 has not been released"}} |
| AC-1.28 | unknown deployment -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.28 | packages missing -> 422 | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"body.packages is required"}} |
| AC-1.28 | refused scans changed nothing | PASS | {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [0, 3], 'packages': [{'package': 'libz', 'version': '1.1.0'}], 'last_scan_day': 5}} |  |
| AC-1.28 | empty list -> runs nothing, last_scan_day 6 | PASS | [] / 6 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[],"last_scan_day":6}} |
| AC-1.28 | scan with 30 packages | PASS | 200 | 200 {"deployment":{"deployment_id":"d2","team_id":"t1","criticality":1,"windows":[1],"packages":[{"ecosystem":"plain","package":"p00","version":"1.0.0"},{"ecosystem":"plain","package":"p01","version":"1.0.0"},{"ecosystem":"plain","package":"p02","version":"1.0... |
| AC-1.29 | deployment before any scan: packages [] last_scan_day null | PASS | {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [0, 3], 'packages': [], 'last_scan_day': None}} | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[],"last_scan_day":null}} |
| AC-1.29 | GET deployment after scan (ops) | PASS | model | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"abc","version":"2.0.0"},{"ecosystem":"plain","package":"libz","version":"1.0.0"},{"ecosystem":"plain","package":"zz","version":"0... |
| AC-1.29 | GET own deployment (team) | PASS | model |  |
| AC-1.29 | GET deployment shows changed values | PASS | model |  |
| AC-1.30 | change criticality only -> 200 record | PASS | {'deployment': {'deployment_id': 'd3', 'team_id': 't2', 'criticality': 1, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'package': 'libz', 'version': '1.0.0'}], 'last_scan_day': 7}} | 200 {"deployment":{"deployment_id":"d3","team_id":"t2","criticality":1,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":7}} |
| AC-1.30 | change windows only -> 200 record | PASS | {'deployment': {'deployment_id': 'd3', 'team_id': 't2', 'criticality': 1, 'windows': [2, 5], 'packages': [{'package': 'libz', 'version': '1.0.0'}], 'last_scan_day': 7}} | 200 {"deployment":{"deployment_id":"d3","team_id":"t2","criticality":1,"windows":[2,5],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":7}} |
| AC-1.30 | change both -> 200 record | PASS | {'deployment': {'deployment_id': 'd3', 'team_id': 't2', 'criticality': 4, 'windows': [6], 'packages': [{'package': 'libz', 'version': '1.0.0'}], 'last_scan_day': 7}} | 200 {"deployment":{"deployment_id":"d3","team_id":"t2","criticality":4,"windows":[6],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":7}} |
| AC-1.30 | change neither field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"a change needs criticality or windows"}} |
| AC-1.30 | change criticality 0 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be between 1 and 5"}} |
| AC-1.30 | change criticality 6 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be between 1 and 5"}} |
| AC-1.30 | change criticality 2.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be an integer"}} |
| AC-1.30 | change criticality '3' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be an integer"}} |
| AC-1.30 | change criticality null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"criticality must be an integer"}} |
| AC-1.30 | change windows [] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows must hold 1 to 7 items"}} |
| AC-1.30 | change windows [7] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows item must be between 0 and 6"}} |
| AC-1.30 | change windows [1,1] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows must be distinct"}} |
| AC-1.30 | change windows [-1] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows item must be between 0 and 6"}} |
| AC-1.30 | change windows null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows must be a list"}} |
| AC-1.30 | change windows '1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"windows must be a list"}} |
| AC-1.30 | change extra field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field team_id"}} |
| AC-1.30 | refused changes changed nothing | PASS | model | 200 {"deployment":{"deployment_id":"d3","team_id":"t2","criticality":4,"windows":[6],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":7}} |
| AC-1.30 | windows order in record for input [5,1] | NOTE |  | returned [5, 1] (spec gives no order; not a failure) |
| AC-1.30 | day 17 after d2 windows -> [3]: POST /plans day 17 slots 1000 -> 201 | PASS | 201 | 201 {"plan":{"day":17,"slots":1000,"upgrades":[{"deployment_id":"d3","ecosystem":"plain","package":"libz","version":"1.10.0"},{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"1.10.0"},{"deployment_id":"d4","ecosystem":"plain","package":"li... |
| AC-1.30 | plan after a windows change uses new windows (d2 in, day 17 mod 3) | PASS | d2 in | ['d1', 'd2', 'd3', 'd4'] |
| AC-1.30 | day 21 (mod 0) after d3 windows -> [5]: POST /plans day 21 slots 1000 -> 201 | PASS | 201 | 201 {"plan":{"day":21,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"1.10.0"}]}} |
| AC-1.30 | d3 no longer eligible on day 21 | PASS | d3 out | ['d1'] |
| AC-1.31 | fix_by = opened_day + 7/30/90/180 at every severity boundary | PASS | [('S000', 4, 184), ('S039', 4, 184), ('S040', 4, 94), ('S069', 4, 94), ('S070', 4, 34), ('S089', 4, 34), ('S090', 4, 11), ('S100', 4, 11)] | [('S000', 4, 184), ('S039', 4, 184), ('S040', 4, 94), ('S069', 4, 94), ('S070', 4, 34), ('S089', 4, 34), ('S090', 4, 11), ('S100', 4, 11)] |
| AC-1.31 | exposure record exact | PASS | d1/A1 2/32 | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'package': 'libz', 'version': '1.0.0', 'opened_day': 2, 'fix_by': 32, 'exploited': False, 'overdue': False}] |
| AC-1.31 | state == model: exploited flag -> exploited true, fix_by unchanged | PASS | equal |  |
| AC-1.31 | state == model: day 33: d2/A1 fix_by 33 not yet overdue | PASS | equal |  |
| AC-1.31 | covered by 4 random worlds (state == model) | PASS |  |  |
| AC-1.32 | after a-1/_ continues strictly after in string order | PASS | strictly after | [('a-1', 'a'), ('a.b', 'A.b:c_d-e'), ('a.b', 'A10'), ('a.b', 'A9'), ('a.b', 'B'), ('a.b', 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX')] |
| AC-1.32 | default limit 100, has_more true | PASS | first 100, true | 200 {"exposures":[{"deployment_id":"d00","advisory_id":"A00","ecosystem":"plain","package":"libz","version":"1.0.0","via":["libz"],"opened_day":1,"fix_by":181,"exploited":false,"overdue":false,"accept |
| AC-1.32 | limit 500 returns all 360, has_more false | PASS | 360, false | (360, False) |
| AC-1.32 | limit exactly the remaining count -> has_more false | PASS | False | False |
| AC-1.32 | limit count-1 -> has_more true | PASS | True | True |
| AC-1.32 | walk with limit 1 == full sorted list | PASS | equal |  |
| AC-1.32 | walk with limit 7 == full sorted list | PASS | equal |  |
| AC-1.32 | limit '0' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.32 | limit '501' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.32 | limit '-1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.32 | limit 'abc' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.32 | limit '1.5' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.32 | limit '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.32 | limit '1e2' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.32 | limit ' 5' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-1.32 | after 'a' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.32 | after 'a/b/c' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.32 | after '/b' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.32 | after 'a/' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.32 | after '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.32 | after 'a b/c' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.32 | after 'd01/A 1' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.32 | after 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx/A' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"after must be <deployment_id>/<advisory_id>"}} |
| AC-1.32 | after 'd05/ZZZ' (ids need not exist) continues strictly after | PASS | 180 | 200 {"exposures":[{"deployment_id":"d06","advisory_id":"A00","ecosystem":"plain","package":"libz","version":"1.0.0","via":["libz"],"opened_day":1,"fix_by":181,"exploited":false,"overdue":false,"accept |
| AC-1.32 | after '0/0' (ids need not exist) continues strictly after | PASS | 360 | 200 {"exposures":[{"deployment_id":"d00","advisory_id":"A00","ecosystem":"plain","package":"libz","version":"1.0.0","via":["libz"],"opened_day":1,"fix_by":181,"exploited":false,"overdue":false,"accept |
| AC-1.32 | after 'zz/zz' (ids need not exist) continues strictly after | PASS | 0 | 200 {"exposures":[],"has_more":false} |
| AC-1.32 | after 'd03/A10' (ids need not exist) continues strictly after | PASS | 259 | 200 {"exposures":[{"deployment_id":"d03","advisory_id":"A11","ecosystem":"plain","package":"libz","version":"1.0.0","via":["libz"],"opened_day":1,"fix_by":181,"exploited":false,"overdue":false,"accept |
| AC-1.32 | after with unencoded '/' | PASS | same | 200 {"exposures":[{"deployment_id":"d03","advisory_id":"A11","ecosystem":"plain","package":"libz","version":"1.0.0","via |
| AC-1.32 | deployment_id filter (ops) | PASS | 30 | 200 {"exposures":[{"deployment_id":"d03","advisory_id":"A00","ecosystem":"plain","package":"libz","version":"1.0.0","via":["libz"],"opened_day":1,"fix_by":181,"exploited":false,"overdue":false,"accept |
| AC-1.32 | deployment_id + after + limit | PASS | A05..A09, true | 200 {"exposures":[{"deployment_id":"d03","advisory_id":"A05","ecosystem":"plain","package":"libz","version":"1.0.0","via":["libz"],"opened_day":1,"fix_by":181,"exploited":false,"overdue":false,"accept |
| AC-1.32 | unknown deployment_id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-1.32 | unknown query parameter ignored (A3) | PASS | 200 | 200 {"exposures":[{"deployment_id":"d00","advisory_id":"A00","ecosystem":"plain","package":"libz","v |
| AC-1.33 | slots 0: POST /plans day 1 slots 0 -> 201 | PASS | 201 | 201 {"plan":{"day":1,"slots":0,"upgrades":[]}} |
| AC-1.33 | slots 0: plan echoes day and slots | PASS | {'day': 1, 'slots': 0} | {'day': 1, 'slots': 0} |
| AC-1.33 | slots 0 -> empty upgrades | PASS | [] | {'day': 1, 'slots': 0, 'upgrades': []} |
| AC-1.33 | day 7 (mod 0) slots 1: POST /plans day 7 slots 1 -> 201 | PASS | 201 | 201 {"plan":{"day":7,"slots":1,"upgrades":[{"deployment_id":"d3","ecosystem":"plain","package":"libz","version":"1.10.0"}]}} |
| AC-1.33 | day 7 (mod 0) slots 1: plan echoes day and slots | PASS | {'day': 7, 'slots': 1} | {'day': 7, 'slots': 1} |
| AC-1.33 | day 8 (mod 1) slots 1000: plan echoes day and slots | PASS | {'day': 8, 'slots': 1000} | {'day': 8, 'slots': 1000} |
| AC-1.33 | day 10 (mod 3) slots 1000: plan echoes day and slots | PASS | {'day': 10, 'slots': 1000} | {'day': 10, 'slots': 1000} |
| AC-1.33 | plans changed nothing a deployment runs (records, open exposures) | PASS | equal | differs |
| AC-1.33 | second plan for day 10 -> already_planned | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-1.33 | plan slots 1001 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"slots must be between 0 and 1000"}} |
| AC-1.33 | plan slots -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"slots must be between 0 and 1000"}} |
| AC-1.33 | plan slots 2.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"slots must be an integer"}} |
| AC-1.33 | plan slots '3' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"slots must be an integer"}} |
| AC-1.33 | plan slots missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.slots is required"}} |
| AC-1.33 | plan slots true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"slots must be an integer"}} |
| AC-1.33 | day 17 after d2 windows -> [3]: plan echoes day and slots | PASS | {'day': 17, 'slots': 1000} | {'day': 17, 'slots': 1000} |
| AC-1.33 | day 21 (mod 0) after d3 windows -> [5]: plan echoes day and slots | PASS | {'day': 21, 'slots': 1000} | {'day': 21, 'slots': 1000} |
| AC-1.33 | slots 1000 accepted | PASS |  |  |
| AC-1.34 | summary risk uses new criticality (== model) | PASS | equal |  |
| AC-1.34 | state == model: day 34: d2/A1 overdue, weight x5 | PASS | equal |  |
| AC-1.34 | exploited x10 | PASS | {'day': 2, 'open_exposures': 4, 'overdue': 0, 'exploited_open': 2, 'risk': 1520} | 200 {"day":2,"open_exposures":4,"overdue":0,"exploited_open":2,"risk":1520} |
| AC-1.34 | overdue x5 (day 9 > fix_by 8) | PASS | {'day': 9, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 4400} | 200 {"day":9,"open_exposures":4,"overdue":2,"exploited_open":2,"risk":4400} |
| AC-1.34 | criticality change applies from its day | PASS | {'day': 9, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 2200} | 200 {"day":9,"open_exposures":4,"overdue":2,"exploited_open":2,"risk":2200} |
| AC-1.34 | covered by 4 random worlds (state == model) | PASS |  |  |
| AC-1.35 | summary/exposures == model | PASS | equal |  |
| AC-1.35 | summary after reset | PASS | zeros | 200 {"day":0,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} |
| AC-1.35 | risk = sum crit x severity | PASS | {'day': 1, 'open_exposures': 4, 'overdue': 0, 'exploited_open': 0, 'risk': 800} | 200 {"day":1,"open_exposures":4,"overdue":0,"exploited_open":0,"risk":800} |
| AC-1.35 | summary == model | PASS | {'day': 9, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 2200} | 200 {"day":9,"open_exposures":4,"overdue":2,"exploited_open":2,"risk":2200} |
| AC-1.35 | covered by 4 random worlds (state == model) | PASS |  |  |
| AC-1.36 | POST /releases Idempotency-Key missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /advisories Idempotency-Key missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /advisories/A0/exploited Idempotency-Key missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /deployments/d1/scans Idempotency-Key missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /deployments/d1/changes Idempotency-Key missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /tokens Idempotency-Key missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /plans Idempotency-Key missing -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /releases Idempotency-Key empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /advisories Idempotency-Key empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /advisories/A0/exploited Idempotency-Key empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /deployments/d1/scans Idempotency-Key empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /deployments/d1/changes Idempotency-Key empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /tokens Idempotency-Key empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /plans Idempotency-Key empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /releases Idempotency-Key 201 chars -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /advisories Idempotency-Key 201 chars -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /advisories/A0/exploited Idempotency-Key 201 chars -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /deployments/d1/scans Idempotency-Key 201 chars -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /deployments/d1/changes Idempotency-Key 201 chars -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /tokens Idempotency-Key 201 chars -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /plans Idempotency-Key 201 chars -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-1.36 | POST /releases Idempotency-Key 1 char accepted | PASS | 2xx | 201 {"release":{"ecosystem":"plain","package":"libz","version":"2.0.4","day":0,"requires":[]}} |
| AC-1.36 | POST /advisories Idempotency-Key 1 char accepted | PASS | 2xx | 201 {"advisory":{"advisory_id":"I4","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.36 | POST /advisories/I4/exploited Idempotency-Key 1 char accepted | PASS | 2xx | 200 {"advisory":{"advisory_id":"I4","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":0,"amended_day":null,"withdrawn_day":null}} |
| AC-1.36 | POST /deployments/d1/scans Idempotency-Key 1 char accepted | PASS | 2xx | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[],"last_scan_day":0}} |
| AC-1.36 | POST /deployments/d1/changes Idempotency-Key 1 char accepted | PASS | 2xx | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":5,"windows":[0,3],"packages":[],"last_scan_day":0}} |
| AC-1.36 | POST /tokens Idempotency-Key 1 char accepted | PASS | 2xx | 200 {"token":{"team_id":"t2","day":0}} |
| AC-1.36 | POST /plans Idempotency-Key 1 char accepted | PASS | 2xx | 201 {"plan":{"day":0,"slots":0,"upgrades":[]}} |
| AC-1.36 | POST /releases Idempotency-Key 200 chars accepted | PASS | 2xx | 201 {"release":{"ecosystem":"plain","package":"libz","version":"2.0.5","day":0,"requires":[]}} |
| AC-1.36 | POST /advisories Idempotency-Key 200 chars accepted | PASS | 2xx | 201 {"advisory":{"advisory_id":"I5","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.36 | POST /advisories/I5/exploited Idempotency-Key 200 chars accepted | PASS | 2xx | 200 {"advisory":{"advisory_id":"I5","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":0,"amended_day":null,"withdrawn_day":null}} |
| AC-1.36 | POST /deployments/d1/scans Idempotency-Key 200 chars accepted | PASS | 2xx | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":5,"windows":[0,3],"packages":[],"last_scan_day":0}} |
| AC-1.36 | POST /deployments/d1/changes Idempotency-Key 200 chars accepted | PASS | 2xx | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":1,"windows":[0,3],"packages":[],"last_scan_day":0}} |
| AC-1.36 | POST /tokens Idempotency-Key 200 chars accepted | PASS | 2xx | 200 {"token":{"team_id":"t2","day":0}} |
| AC-1.36 | POST /plans Idempotency-Key 200 chars accepted | PASS | 2xx | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-1.37 | feed replays a key used under its old token -> first response | PASS | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.0.0","day":1,"requires":[]}} | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.0.0","day":1,"requires":[]}} |
| AC-1.37 | old key with a new body under new token -> idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-1.37 | release replay -> same 201 body (no already_released) | PASS | 201 {"release":{"ecosystem":"plain","package":"zlib","version":"1.0.0","day":1,"requires":[]}} | 201 {"release":{"ecosystem":"plain","package":"zlib","version":"1.0.0","day":1,"requires":[]}} |
| AC-1.37 | JSON-equal body, other key order/whitespace -> replay (A4) | PASS | 201 {"release":{"ecosystem":"plain","package":"zlib","version":"1.0.0","day":1,"requires":[]}} | 201 {"release":{"ecosystem":"plain","package":"zlib","version":"1.0.0","day":1,"requires":[]}} |
| AC-1.37 | same key different body -> idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-1.37 | same key different path -> idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-1.37 | reuse attempt created nothing | PASS | 404 | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-1.37 | scan replay -> first response | PASS | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":2}} | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":2}} |
| AC-1.37 | scan replay changed nothing (still 1.1.0, last_scan_day 3) | PASS | {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [0, 3], 'packages': [{'package': 'libz', 'version': '1.1.0'}], 'last_scan_day': 3}} | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.1.0"}],"last_scan_day":3}} |
| AC-1.37 | same scan key on another deployment path -> reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-1.37 | change replay -> first response, no second effect | PASS | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":5,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.1.0"}],"last_scan_day":3}} | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":5,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.1.0"}],"last_scan_day":3}} |
| AC-1.37 | advisory replay -> first 201 (exploited_day null) | PASS | 201 {"advisory":{"advisory_id":"A1","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":"1.1.0"}],"severity":50,"likelihood":5,"published_day":3,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} | 201 {"advisory":{"advisory_id":"A1","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":"1.1.0"}],"severity":50,"likelihood":5,"published_day":3,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-1.37 | exploited replay -> first 200 (no already_exploited) | PASS | 200 {"advisory":{"advisory_id":"A1","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":"1.1.0"}],"severity":50,"likelihood":5,"published_day":3,"exploited_day":3,"amended_day":null,"withdrawn_day":null}} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":"1.1.0"}],"severity":50,"likelihood":5,"published_day":3,"exploited_day":3,"amended_day":null,"withdrawn_day":null}} |
| AC-1.37 | plan replay -> same 201 plan (no already_planned) | PASS | 201 {"plan":{"day":4,"slots":3,"upgrades":[]}} | 201 {"plan":{"day":4,"slots":3,"upgrades":[]}} |
| AC-1.37 | tokens replay -> first 200 (not token_taken) | PASS | 200 {"token":{"team_id":"t1","day":4}} | 200 {"token":{"team_id":"t1","day":4}} |
| AC-1.37 | token still valid after replay | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":2,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.1.0"}],"last_scan_day":3}} |
| AC-1.37 | scan unknown_release (first) | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"newpkg 1.0.0 has not been released"}} |
| AC-1.37 | refusal replay -> same 409 unknown_release even after release exists | PASS | 409 {"error":{"code":"unknown_release","message":"newpkg 1.0.0 has not been released"}} | 409 {"error":{"code":"unknown_release","message":"newpkg 1.0.0 has not been released"}} |
| AC-1.37 | refusal replay changed nothing | PASS | {'deployment': {'deployment_id': 'd2', 'team_id': 't1', 'criticality': 1, 'windows': [1], 'packages': [], 'last_scan_day': None}} | 200 {"deployment":{"deployment_id":"d2","team_id":"t1","criticality":1,"windows":[1],"packages":[],"last_scan_day":null}} |
| AC-1.37 | stale_time refusal replay -> same 409 | PASS | 409 stale_time twice | ('409 {"error":{"code":"stale_time","message":"day 1 is before the latest accepted day 5"}}', '409 {"error":{"code":"stale_time","message":"day 1 is before the latest accepted day 5"}}') |
| AC-1.37 | 404 refusal then different body same key -> reuse | PASS | 404 then 409 reuse | ('404 {"error":{"code":"not_found","message":"team not found"}}', '409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}}') |
| AC-1.37 | already_released refusal replay -> same 409 | PASS | 409 {"error":{"code":"already_released","message":"this package version is already released"}} | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.37 | same key used by feed, scanner, ops: independent (all 2xx) | PASS | (201, 200, 200) | ('201 {"release":{"ecosystem":"plain","package":"scoped","version":"1.0.0","day":5,"requires":[]}}', '200 {"deployment":{"deployment_id":"d3","team_id":"t2","criticality":5,"windows":[0,1,2,3,4,5,6],"packages":[],"last_scan_day":5}}', '200 {"deployment":{"depl... |
| AC-1.37 | state == model after replays | PASS | equal |  |
| AC-1.38 | GET /_test/export -> 200 JSON | PASS | 200 | 200 {"format":"exposure-export","version":4,"entries":[{"t":"reset","b":{"teams":[{"team_id":"t1","token":"tok-t1-fb0968 |
| AC-1.38 | export within 1 s | PASS | <1 s | 1 ms |
| AC-1.38 | import of tampered doc (int leaf ['version'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-1.38 | import of tampered doc (str leaf ['format'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-1.38 | import of tampered doc (last int leaf ['entries', 19, 'b', 'day'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-1.38 | import of tampered doc (extra top-level key) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-1.38 | import of tampered doc (first top-level key removed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-1.38 | import of tampered doc (malformed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-1.38 | import of tampered doc (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-1.38 | import of tampered doc (list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-1.38 | import of tampered doc (null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-1.38 | import of tampered doc (foreign doc) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-1.38 | tampered imports changed nothing | PASS | equal | differs |
| AC-1.38 | import of exported doc -> 204 | PASS | 204 | 204  |
| AC-1.38 | import within 10 s | PASS | <10 s | 18 ms |
| AC-1.38 | tokens of the state before import -> 401 | PASS | 401 | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.38 | after import: exposures/summary/deployments/advisories == exporter | PASS | equal | ({'day': 40, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 33610}, {'day': 40, 'open_exposures': 4, 'overdue': 2, 'exploited_open': 2, 'risk': 33610}) |
| AC-1.38 | after import: plan replay -> 201 same plan | PASS | {'plan': {'day': 7, 'slots': 2, 'upgrades': [{'deployment_id': 'd1', 'package': 'libz', 'version': '2.0.0'}, {'deployment_id': 'd3', 'package': 'ssl', 'version': '1.5.0'}]}} | 201 {"plan":{"day":7,"slots":2,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"2.0.0"},{"deployment_id":"d3","ecosystem":"plain","package":"ssl","version":"1.5.0"}]}} |
| AC-1.38 | after import: release replay -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"libz","version":"2.1.0","day":12,"requires":[]}} |
| AC-1.38 | after import: tokens replay -> 200 | PASS | 200 | 200 {"token":{"team_id":"t1","day":12}} |
| AC-1.38 | after import: refusal replay -> 409 unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"nope 1.0.0 has not been released"}} |
| AC-1.38 | after import: stale day still refused | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 39 is before the latest accepted day 40"}} |
| AC-1.38 | after import: plan for the current day 40 -> 201 | PASS | 201 | 201 {"plan":{"day":40,"slots":0,"upgrades":[]}} |
| AC-1.38 | after import: day 40 now planned -> already_planned | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-1.38 | after import: released version still released | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-1.38 | after import: replaced t1 token -> 401 | PASS | 401 | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-1.38 | after import: new t1 token -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1.0.0"},{"ecosystem":"plain","package":"ssl","version":"1.0.0"}],"last_scan_day":2}} |
| AC-1.38 | after import: old t1 token still taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-1.38 | after import and more requests: state == model | PASS | equal |  |
| AC-1.38 | re-import of the same document -> 204 | PASS | 204 | 204  |
| AC-1.38 | imported state survives SIGKILL restart | PASS | equal | (1.5200395149877295, '') |
| AC-1.38 | import body deeply nested arrays -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-1.38 | import body deeply nested objects -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field a"}} |
| AC-1.38 | import body invalid UTF-8 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-1.38 | import body NUL bytes -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-1.39 | section 14 policy comparison | NOTE |  | skipped: no --baseline-base given |

## Latency (ms) per endpoint

| endpoint | n | median | p95 | max |
|---|---|---|---|---|
| GET /_test/export | 2 | 6.7 | 6.7 | 6.7 |
| GET /advisories/{id} | 40 | 1.9 | 3.4 | 5.2 |
| GET /d1/deployments/d1 | 2 | 1.6 | 1.6 | 1.6 |
| GET /deployments/{id} | 104 | 2.0 | 4.2 | 10.8 |
| GET /exposures | 890 | 1.9 | 3.4 | 7.3 |
| GET /health | 36 | 1.7 | 13.1 | 22.3 |
| GET /summary | 278 | 1.8 | 3.3 | 6.0 |
| POST /_test/import | 16 | 1.5 | 43.7 | 43.7 |
| POST /_test/reset | 78 | 2.8 | 16.9 | 186.0 |
| POST /advisories | 375 | 5.9 | 33.6 | 75.6 |
| POST /advisories/{id}/exploited | 140 | 6.0 | 35.6 | 49.5 |
| POST /deployments/{id}/changes | 177 | 6.0 | 41.4 | 56.6 |
| POST /deployments/{id}/scans | 779 | 6.0 | 25.6 | 53.6 |
| POST /plans | 373 | 6.2 | 36.6 | 50.9 |
| POST /releases | 561 | 6.7 | 42.4 | 83.2 |
| POST /tokens | 111 | 6.2 | 33.6 | 45.1 |
