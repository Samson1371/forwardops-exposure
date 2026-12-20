# s4_ac.py results

base http://127.0.0.1:28080  container vs4  start http://127.0.0.1:28081  s3 http://127.0.0.1:28082  s2 http://127.0.0.1:28083  s1 http://127.0.0.1:28084  rows {'PASS': 415, 'FAIL': 0, 'NOTE': 5}

## Verdict per AC

| AC | Result |
|---|---|
| AC-4.1 | PASS |
| AC-4.2 | PASS |
| AC-4.3 | PASS |
| AC-4.4 | PASS |
| AC-4.5 | PASS |
| AC-4.6 | PASS |
| AC-4.7 | PASS |
| AC-4.8 | PASS |
| AC-4.9 | PASS |
| AC-4.10 | PASS |
| AC-4.11 | PASS |
| AC-4.12 | PASS |
| AC-4.13 | PASS |
| AC-4.14 | PASS |
| AC-4.15 | PASS |
| AC-4.16 | PASS |
| AC-4.17 | PASS |
| AC-4.18 | PASS |
| AC-4.19 | PASS |
| AC-4.20 | PASS |
| AC-4.21 | PASS |
| AC-4.22 | PASS |
| AC-4.23 | PASS |
| AC-4.24 | PASS |

## Failures and notes

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-4.12 | d2 as_of 22 via (release of day 30 named by a scan of day 22) | NOTE |  | [['api']] |
| AC-4.20 | stage-2: scan of day H-1 (8, before the document's highest day) | NOTE |  | 409 {"error":{"code":"stale_time","message":"day 8 is before the latest accepted day 9"}} |
| AC-4.20 | stage-2: after day 14, scan of day 8 (below the document's highest day) | NOTE |  | 409 {"error":{"code":"stale_time","message":"day 8 is before day 9, the earliest a scan may be dated now"}} |
| AC-4.20 | stage-1: scan of day H-1 (8, before the document's highest day) | NOTE |  | 409 {"error":{"code":"stale_time","message":"day 8 is before the latest accepted day 9"}} |
| AC-4.20 | stage-1: after day 14, scan of day 8 (below the document's highest day) | NOTE |  | 409 {"error":{"code":"stale_time","message":"day 8 is before day 9, the earliest a scan may be dated now"}} |

## All checks

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-4.1 | amendment by scanner -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-4.1 | amendment by ops -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-4.1 | amendment by t1 -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-4.1 | unknown advisory -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-4.1 | unknown advisory + invalid body -> 404 first | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-4.1 | amendment neither ranges nor severity -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"an amendment needs ranges or severity"}} |
| AC-4.1 | amendment unnamed field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field likelihood"}} |
| AC-4.1 | amendment no day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-4.1 | amendment day -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-4.1 | amendment day 2.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-4.1 | amendment day true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-4.1 | amendment day '2' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-4.1 | amendment severity -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be between 0 and 100"}} |
| AC-4.1 | amendment severity 101 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be between 0 and 100"}} |
| AC-4.1 | amendment severity 50.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be an integer"}} |
| AC-4.1 | amendment severity true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be an integer"}} |
| AC-4.1 | amendment severity '50' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be an integer"}} |
| AC-4.1 | amendment severity null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"severity must be an integer"}} |
| AC-4.1 | amendment ranges [] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must hold 1 to 10 items"}} |
| AC-4.1 | amendment 11 ranges -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must hold 1 to 10 items"}} |
| AC-4.1 | amendment ranges null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must be a list"}} |
| AC-4.1 | amendment ranges 'x' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must be a list"}} |
| AC-4.1 | amendment range missing fixed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed is required"}} |
| AC-4.1 | amendment range extra key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range has unknown field x"}} |
| AC-4.1 | amendment range bound not a wren version -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a wren version"}} |
| AC-4.1 | amendment introduced not older than fixed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be older than range.fixed"}} |
| AC-4.1 | amendment valid severity + invalid ranges -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ranges must hold 1 to 10 items"}} |
| AC-4.1 | amendment body is a list -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-4.1 | amendment not JSON -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body is not valid JSON"}} |
| AC-4.1 | refused amendments changed nothing | PASS | unchanged | changed |
| AC-4.1 | severity-only amendment record: severity 60, ranges kept, amended_day 2 | PASS | {'advisory': {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '1.5.0'}], 'severity': 60, 'likelihood': 300, 'published_day': 2, 'exploited_day': None, 'amended_day': 2, 'withdrawn_day': None}} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":60,"likelihood":300,"published_day":2,"exploited_day":null,"amended_day":2,"withdrawn_day":null}} |
| AC-4.1 | amendment at a day below the highest -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 2 is before the latest accepted day 3"}} |
| AC-4.1 | stale + unknown advisory -> 404 first | PASS | 404 | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-4.1 | amendment severity 95 day 3 -> 200 with new values | PASS | {'advisory': {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '1.5.0'}], 'severity': 95, 'likelihood': 300, 'published_day': 2, 'exploited_day': None, 'amended_day': 3, 'withdrawn_day': None}} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":95,"likelihood":300,"published_day":2,"exploited_day":null,"amended_day":3,"withdrawn_day":null}} |
| AC-4.1 | ranges-only amendment: ranges replaced, severity kept | PASS | {'advisory': {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': '1.5.0', 'fixed': None}], 'severity': 95, 'likelihood': 300, 'published_day': 2, 'exploited_day': None, 'amended_day': 4, 'withdrawn_day': None}} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":"1.5.0","fixed":null}],"severity":95,"likelihood":300,"published_day":2,"exploited_day":null,"amended_day":4,"withdrawn_day":null}} |
| AC-4.1 | A31: amendment equal to the current values -> 200, amended_day set | PASS | 200 amended_day 5 | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":95,"likelihood":300,"published_day":2,"exploited_day":null,"amended_da |
| AC-4.1 | state after amendments == model | PASS | equal |  |
| AC-4.2 | withdrawal by scanner -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-4.2 | withdrawal by ops -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-4.2 | withdrawal by t2 -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-4.2 | unknown advisory -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"advisory not found"}} |
| AC-4.2 | withdrawal extra field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field reason"}} |
| AC-4.2 | withdrawal severity field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field severity"}} |
| AC-4.2 | withdrawal empty body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-4.2 | withdrawal day -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-4.2 | withdrawal day 'x' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-4.2 | withdrawal day null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-4.2 | withdrawal list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-4.2 | withdrawal -> 200 record withdrawn_day 3 | PASS | {'advisory': {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '1.5.0'}], 'severity': 50, 'likelihood': 100, 'published_day': 2, 'exploited_day': None, 'amended_day': None, 'withdrawn_day': 3}} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":50,"likelihood":100,"published_day":2,"exploited_day":null,"amended_day":null,"withdrawn_day":3}} |
| AC-4.2 | every exposure to A1 closed now | PASS | none | [] |
| AC-4.2 | as_of 2 (before the withdrawal) still shows d1, d3 on A1 | PASS | ['d1', 'd3'] | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 2, 'fix_by': 92, 'exploited': False, 'overdue': False, 'accepted_until': None}, {'deployment_id': 'd1', 'advisory_id': 'A2'... |
| AC-4.2 | withdrawal at a stale day -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 2 is before the latest accepted day 3"}} |
| AC-4.2 | a later scan never reopens an exposure to the withdrawn advisory | PASS | ['A2'] | ['A2'] |
| AC-4.2 | late scan of day 2 shows A1 open on day 2 only, closed by the withdrawal (as_of None) | PASS | equal |  |
| AC-4.2 | late scan of day 2 shows A1 open on day 2 only, closed by the withdrawal (as_of 2) | PASS | equal |  |
| AC-4.2 | late scan of day 2 shows A1 open on day 2 only, closed by the withdrawal (as_of 3) | PASS | equal |  |
| AC-4.2 | late scan of day 2 shows A1 open on day 2 only, closed by the withdrawal (as_of 4) | PASS | equal |  |
| AC-4.2 | state == model | PASS | equal |  |
| AC-4.3 | amend a withdrawn advisory -> 409 withdrawn | PASS | 409 withdrawn | 409 {"error":{"code":"withdrawn","message":"the advisory is withdrawn"}} |
| AC-4.3 | withdraw a withdrawn advisory -> 409 withdrawn | PASS | 409 withdrawn | 409 {"error":{"code":"withdrawn","message":"the advisory is withdrawn"}} |
| AC-4.3 | flag a withdrawn advisory -> 409 withdrawn | PASS | 409 withdrawn | 409 {"error":{"code":"withdrawn","message":"the advisory is withdrawn"}} |
| AC-4.3 | flag a withdrawn advisory with since -> 409 withdrawn | PASS | 409 withdrawn | 409 {"error":{"code":"withdrawn","message":"the advisory is withdrawn"}} |
| AC-4.3 | A25: stale day on a withdrawn advisory -> stale_time first | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 3 is before the latest accepted day 4"}} |
| AC-4.3 | invalid body on a withdrawn advisory -> 422 first | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"an amendment needs ranges or severity"}} |
| AC-4.3 | nothing changed | PASS | unchanged | changed |
| AC-4.3 | A25: flag a withdrawn + already exploited advisory -> withdrawn first | PASS | 409 withdrawn | 409 {"error":{"code":"withdrawn","message":"the advisory is withdrawn"}} |
| AC-4.4 | POST /advisories record has amended_day null, withdrawn_day null | PASS | {'advisory': {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '1.5.0'}], 'severity': 50, 'likelihood': 300, 'published_day': 2, 'exploited_day': None, 'amended_day': None, 'withdrawn_day': None}} | 201 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":50,"likelihood":300,"published_day":2,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-4.4 | record keys exactly the stage-3 fields + amended_day, withdrawn_day | PASS | 10 keys | 201 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":50,"likelihood":300,"published_day":2,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-4.4 | GET /advisories/A1 shows current ranges/severity and amended_day | PASS | {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '1.5.0'}], 'severity': 95, 'likelihood': 300, 'published_day': 2, 'exploited_day': None, 'amended_day': 3, 'withdrawn_day': None} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":95,"likelihood":300,"published_day":2,"exploited_day":null,"amended_day":3,"withdrawn_day":null}} |
| AC-4.4 | withdrawal of an exploited advisory keeps exploited_day | PASS | {'advisory': {'advisory_id': 'A2', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': None}], 'severity': 50, 'likelihood': 100, 'published_day': 2, 'exploited_day': 4, 'amended_day': None, 'withdrawn_day': 4}} | 200 {"advisory":{"advisory_id":"A2","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":50,"likelihood":100,"published_day":2,"exploited_day":4,"amended_day":null,"withdrawn_day":4}} |
| AC-4.5 | amendment without Idempotency-Key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-4.5 | amendment with empty key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-4.5 | amendment with 201-char key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-4.5 | amendment with 200-char key -> 200 | PASS | 200 | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":60,"likelihood":300,"published_day":2,"exploited_day":null,"amended_day":2,"withdrawn_day":null}} |
| AC-4.5 | same key + same body -> first response, byte-equal | PASS | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}]," | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}]," |
| AC-4.5 | same key + different body -> 409 idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-4.5 | same key on the withdrawal path -> 409 idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-4.5 | same key by another caller (ops freeze) -> its own request | PASS | 201 | 201 {"freeze":{"deployment_id":"d1","from":99,"until":99,"day":14}} |
| AC-4.5 | repeat after the day moved on -> first response (before stale_time) | PASS | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}]," | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}]," |
| AC-4.5 | a refusal (409 stale_time) is replayed as it was | PASS | 409 {"error":{"code":"stale_time","message":"day 14 is before the latest accepted day 15"}} | 409 {"error":{"code":"stale_time","message":"day 14 is before the latest accepted day 15"}} |
| AC-4.5 | withdrawal without key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-4.5 | acceptance without key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-4.6 | since -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"since must be between 0 and 20"}} |
| AC-4.6 | since 21 (above day) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"since must be between 0 and 20"}} |
| AC-4.6 | since 1.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"since must be an integer"}} |
| AC-4.6 | since true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"since must be an integer"}} |
| AC-4.6 | since null (A26) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"since must be an integer"}} |
| AC-4.6 | since '10' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"since must be an integer"}} |
| AC-4.6 | since [] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"since must be an integer"}} |
| AC-4.6 | since 4 < published_day 5 -> 409 before_publication | PASS | 409 before_publication | 409 {"error":{"code":"before_publication","message":"since is before the advisory was published"}} |
| AC-4.6 | since above day + stale day -> 422 first | PASS | 422 | 422 {"error":{"code":"validation_failed","message":"since must be between 0 and 19"}} |
| AC-4.6 | valid since + stale day -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 19 is before the latest accepted day 20"}} |
| AC-4.6 | refusals changed nothing | PASS | unchanged | changed |
| AC-4.6 | flag day 20 since 12 -> exploited_day 12 | PASS | {'advisory': {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '1.5.0'}], 'severity': 50, 'likelihood': 100, 'published_day': 5, 'exploited_day': 12, 'amended_day': None, 'withdrawn_day': None}} | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":50,"likelihood":100,"published_day":5,"exploited_day":12,"amended_day":null,"withdrawn_day":null}} |
| AC-4.6 | exploited_day is 12 | PASS | 12 | 200 {"advisory":{"advisory_id":"A1","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":50,"likelihood":100,"published_day":5,"exploited_day":12,"amended_day" |
| AC-4.6 | flag without since -> exploited_day = day 20 | PASS | 20 | 200 {"advisory":{"advisory_id":"A2","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":50,"likelihood":100,"published_day":5,"exploited_day":20,"amended_day" |
| AC-4.6 | since == published_day -> 200 exploited_day 5 | PASS | 5 | 200 {"advisory":{"advisory_id":"A3","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":"1.5.0"}],"severity":50,"likelihood":100,"published_day":5,"exploited_day":5,"amended_day": |
| AC-4.6 | A25: already exploited + since before publication -> already_exploited | PASS | 409 already_exploited | 409 {"error":{"code":"already_exploited","message":"the advisory is already flagged exploited"}} |
| AC-4.6 | since == day -> 200 | PASS | 20 | 200 {"advisory":{"advisory_id":"A4","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":50,"likelihood":100,"pu |
| AC-4.6 | as_of 5..20: exploited, exploited_open, risk (x10) follow exploited_day <= day | PASS |  |  |
| AC-4.6 | d1/A1 exploited false as_of 11, true as_of 12 | PASS | False, True | ([{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 5, 'fix_by': 95, 'exploited': False, 'overdue': False, 'accepted_until': None}], [{'deployment_id': 'd1', 'advisory_id': '... |
| AC-4.7 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.7 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.7 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.7 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.8 | amended ranges close d1/d3 and open d2 at day 4 (as_of None) == model | PASS | equal |  |
| AC-4.8 | amended ranges close d1/d3 and open d2 at day 4 (as_of 3) == model | PASS | equal |  |
| AC-4.8 | amended ranges close d1/d3 and open d2 at day 4 (as_of 4) == model | PASS | equal |  |
| AC-4.8 | after ranges [1.5.0, inf): only d2 (2.0.0) exposed, opened_day 4 | PASS | [('d2', 4)] | [('d2', 4)] |
| AC-4.8 | ranges back: d1, d3 exposed again as new exposures (opened_day 5) | PASS | [('d1', 5), ('d3', 5)] | [('d1', 5), ('d3', 5)] |
| AC-4.8 | seed 1: 250 random ops ({'compare': 24, 'asof': 47, 'known': 47, 'plans': 24, 'late': 40, 'late_refused': 6, 'amend': 21, 'withdraw': 5, 'since': 3, 'accept': 13, 'unexpected': 0, 'kept': 42}): now, as_of, (as_of, known) == model; plans legal | PASS |  |  |
| AC-4.8 | seed 2: 250 random ops ({'compare': 26, 'asof': 51, 'known': 51, 'plans': 36, 'late': 30, 'late_refused': 5, 'amend': 6, 'withdraw': 3, 'since': 3, 'accept': 6, 'unexpected': 0, 'kept': 48}): now, as_of, (as_of, known) == model; plans legal | PASS |  |  |
| AC-4.8 | seed 3: 250 random ops ({'compare': 26, 'asof': 51, 'known': 51, 'plans': 21, 'late': 35, 'late_refused': 4, 'amend': 22, 'withdraw': 5, 'since': 6, 'accept': 9, 'unexpected': 0, 'kept': 45}): now, as_of, (as_of, known) == model; plans legal | PASS |  |  |
| AC-4.8 | seed 4: 250 random ops ({'compare': 26, 'asof': 52, 'known': 52, 'plans': 21, 'late': 39, 'late_refused': 9, 'amend': 8, 'withdraw': 5, 'since': 4, 'accept': 10, 'unexpected': 0, 'kept': 49}): now, as_of, (as_of, known) == model; plans legal | PASS |  |  |
| AC-4.9 | fix_by by severity of the day read (as_of None) == model | PASS | equal |  |
| AC-4.9 | fix_by by severity of the day read (as_of 2) == model | PASS | equal |  |
| AC-4.9 | fix_by by severity of the day read (as_of 3) == model | PASS | equal |  |
| AC-4.9 | day 14: d1/d3 opened 5 at severity 95 -> fix_by 12, overdue | PASS | equal |  |
| AC-4.9 | severity 10 from day 14: fix_by 185 on reads of day 14, 12 before (as_of None) | PASS | equal |  |
| AC-4.9 | severity 10 from day 14: fix_by 185 on reads of day 14, 12 before (as_of 12) | PASS | equal |  |
| AC-4.9 | severity 10 from day 14: fix_by 185 on reads of day 14, 12 before (as_of 13) | PASS | equal |  |
| AC-4.9 | severity 10 from day 14: fix_by 185 on reads of day 14, 12 before (as_of 14) | PASS | equal |  |
| AC-4.9 | as_of 13 still fix_by 12, overdue true (amendment later than the day read) | PASS | fix_by 12 overdue | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 5, 'fix_by': 12, 'exploited': False, 'overdue': True, 'accepted_until': None}] |
| AC-4.9 | now fix_by 185, not overdue | PASS | fix_by 185 | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 5, 'fix_by': 185, 'exploited': False, 'overdue': False, 'accepted_until': None}] |
| AC-4.9 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.9 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.9 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.9 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.10 | as_of 12 (as known now) shows the later late scans; (12, 21) the same | PASS | equal |  |
| AC-4.10 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.10 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.10 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.10 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.11 | scan of day H-15 (15) -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 15 is before day 16, the earliest a scan may be dated now"}} |
| AC-4.11 | scan of day 0 -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 0 is before day 16, the earliest a scan may be dated now"}} |
| AC-4.11 | refused late scan changed nothing (now and as_of 14/15/16/30) | PASS | unchanged | [] |
| AC-4.11 | scan of day -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-4.11 | scan of day H-14 (16) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d4","team_id":"t2","criticality":4,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","version":"1.0.0"}],"last_scan_day":16}} |
| AC-4.11 | a late scan does not change the highest accepted day (summary day 30) | PASS | 30 | {'day': 30, 'open_exposures': 2, 'overdue': 0, 'exploited_open': 0, 'risk': 350} |
| AC-4.11 | as_of 31 still above the highest day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 30"}} |
| AC-4.11 | release one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | advisory one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | amendment one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | withdrawal one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | exploited one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | exploited with since one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | acceptance one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | change one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | freeze one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | tokens one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | plan one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | yank one day back -> 409 stale_time (only scans may be late) | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 29 is before the latest accepted day 30"}} |
| AC-4.11 | those refusals changed nothing | PASS | unchanged | changed |
| AC-4.11 | after day 31: scan of day 16 -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 16 is before day 17, the earliest a scan may be dated now"}} |
| AC-4.11 | after day 31: scan of day 17 -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d4","team_id":"t2","criticality":4,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","version":"1.0.0"}],"last_scan_day":17}} |
| AC-4.11 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.11 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.11 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.11 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.12 | d1: last_scan_day 20 (highest), packages of the day-20 scan (2.0.0) | PASS | {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 1, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}], 'last_scan_day': 20} | {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 1, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}], 'last_scan_day': |
| AC-4.12 | d2: late scan after its last scan -> runs it now, last_scan_day 18 | PASS | {'deployment_id': 'd2', 'team_id': 't2', 'criticality': 2, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0'}], 'last_scan_day': 18} | {'deployment': {'deployment_id': 'd2', 'team_id': 't2', 'criticality': 2, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0'}], 'last_scan_day': |
| AC-4.12 | open now: d2 (opened 18), d3 (opened 10), d4 (opened 16), d5 (opened 20); not d1 | PASS | [('d2', 18), ('d3', 10), ('d4', 16), ('d5', 20)] | [('d2', 18), ('d3', 10), ('d4', 16), ('d5', 20)] |
| AC-4.12 | d1 as_of 17: exposed since 16 (between its scans of 10 and 20), version 1.2.0 | PASS | [(16, '1.2.0', 106)] | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 16, 'fix_by': 106, 'exploited': False, 'overdue': False, 'accepted_until': None}] |
| AC-4.12 | as_of 0..30 after late scans (rewritten opened_day/fix_by/version/open-closed) == model | PASS |  |  |
| AC-4.12 | same-day scan accepted later is the latest moment: d1 runs 1.0.0 now, exposure opened 20 | PASS | 1.0.0 | {'deployment': {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 1, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'ecosystem': 'wren', 'package': 'libz', 'version': '1.0.0'}], 'last_scan_day': |
| AC-4.12 | same-day late scan == model | PASS | equal |  |
| AC-4.12 | A28: late scan naming a release of a later day; via from its requires (as_of 22, now) | PASS | equal |  |
| AC-4.12 | d2 as_of 22 via (release of day 30 named by a scan of day 22) | NOTE |  | [['api']] |
| AC-4.12 | late scan repeat -> first response | PASS | 200 {"deployment":{"deployment_id":"d4","team_id":"t2","criticality":4,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","version":"2.0.0"}],"last_scan_day":18}} | 200 {"deployment":{"deployment_id":"d4","team_id":"t2","criticality":4,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","version":"2.0.0"}],"last_scan_day":18}} |
| AC-4.12 | final state == model | PASS | equal |  |
| AC-4.12 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.12 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.12 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.12 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.13 | /exposures known without as_of -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known needs as_of"}} |
| AC-4.13 | /exposures known empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /exposures known 'x' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /exposures known 14.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /exposures known -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /exposures known < as_of -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 14 to 20"}} |
| AC-4.13 | /exposures known above highest -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /exposures as_of invalid with known -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-4.13 | /exposures known = as_of -> 200 | PASS | 200 | 200 {"exposures":[],"has_more":false} |
| AC-4.13 | /exposures known = highest -> 200 | PASS | 200 | 200 {"exposures":[{"deployment_id":"d1","advisory_id":"A1","ecosystem":"wren","package":"libz","version":"1.2.0","via":["libz"],"opened_day":13,"fix_by":103,"exploited":true,"overdue":false,"accepted_until":null}],"has_more":false} |
| AC-4.13 | /summary known without as_of -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known needs as_of"}} |
| AC-4.13 | /summary known empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /summary known 'x' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /summary known 14.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /summary known -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /summary known < as_of -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 14 to 20"}} |
| AC-4.13 | /summary known above highest -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 13 to 20"}} |
| AC-4.13 | /summary as_of invalid with known -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-4.13 | /summary known = as_of -> 200 | PASS | 200 | 200 {"day":13,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} |
| AC-4.13 | /summary known = highest -> 200 | PASS | 200 | 200 {"day":13,"open_exposures":1,"overdue":0,"exploited_open":1,"risk":1500} |
| AC-4.13 | A30: known on GET /deployments/{id} is ignored | PASS | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","ver | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","ver |
| AC-4.14 | as_of 13 known 19: the late since counts only once its flag is known | PASS | equal |  |
| AC-4.14 | as_of 13 known 20: the late since counts only once its flag is known | PASS | equal |  |
| AC-4.14 | as_of 13 known 21: the late since counts only once its flag is known | PASS | equal |  |
| AC-4.14 | as_of 13 known 19: d1/A1 not exploited (flag of day 20 not yet known) | PASS | exploited false | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 5, 'fix_by': 95, 'exploited': False, 'overdue': False, 'accepted_until': None}] |
| AC-4.14 | every (as_of, known) pair 10 <= as_of <= known <= 20 == model (ops, teams, filters) | PASS | equal | [] |
| AC-4.14 | late scan of day 13 accepted after a day-15 request: unknown at known 14, known at 15 | PASS | [] then d1 opened 13 | ([], [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 13, 'fix_by': 103, 'exploited': False, 'overdue': False, 'accepted_until': None}]) |
| AC-4.14 | (17,17): severity 95 -> fix_by 20, accepted_until 40, not overdue, not exploited (flag day 18) | PASS | [(20, 40, False, False)] | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 13, 'fix_by': 20, 'exploited': False, 'overdue': False, 'accepted_until': 40}] |
| AC-4.14 | late scan of day 14 accepted after a day-19 request: d2 absent at known 18, present at 19 | PASS | absent / present | (['d1'], ['d1', 'd2']) |
| AC-4.14 | (14,18): d1 exploited (since 13 known from the day-18 flag) | PASS | [True] | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 13, 'fix_by': 103, 'exploited': True, 'overdue': False, 'accepted_until': None}] |
| AC-4.14 | summary with known: day = as_of | PASS | 14 | {'day': 14, 'open_exposures': 2, 'overdue': 0, 'exploited_open': 2, 'risk': 2000} |
| AC-4.14 | paging limit 1 with known == the full list | PASS | 2 | (2, []) |
| AC-4.14 | 55 (as_of, known) reads with known < the highest day unchanged after late scans, amendment, acceptance | PASS | unchanged | [] |
| AC-4.14 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.14 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.14 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.14 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.15 | acceptance of a withdrawn advisory -> 409 not_exposed | PASS | 409 not_exposed | 409 {"error":{"code":"not_exposed","message":"the deployment has no open exposure to this advisory"}} |
| AC-4.15 | acceptance by feed -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-4.15 | acceptance by scanner -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-4.15 | acceptance missing until -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.until is required"}} |
| AC-4.15 | acceptance missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-4.15 | acceptance extra field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field reason"}} |
| AC-4.15 | acceptance from field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field from"}} |
| AC-4.15 | acceptance until < day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be between 12 and 9007199254740991"}} |
| AC-4.15 | acceptance until '14' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be an integer"}} |
| AC-4.15 | acceptance until 14.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be an integer"}} |
| AC-4.15 | acceptance until true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be an integer"}} |
| AC-4.15 | acceptance until null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be an integer"}} |
| AC-4.15 | acceptance until -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be between 12 and 9007199254740991"}} |
| AC-4.15 | acceptance deployment_id '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment_id must be a valid id"}} |
| AC-4.15 | acceptance deployment_id 'a b' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment_id must be a valid id"}} |
| AC-4.15 | acceptance deployment_id 65 chars -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment_id must be a valid id"}} |
| AC-4.15 | acceptance advisory_id '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-4.15 | acceptance advisory_id 7 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"advisory_id must be a valid id"}} |
| AC-4.15 | acceptance day -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-4.15 | acceptance list body -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body must be an object"}} |
| AC-4.15 | unknown deployment -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-4.15 | A25: unknown deployment + unknown advisory -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-4.15 | team t2 for t1's d1 -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-4.15 | team t1 for t2's d3 (not exposed either) -> 404 first | PASS | 404 | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-4.15 | unknown advisory -> 409 not_exposed | PASS | 409 not_exposed | 409 {"error":{"code":"not_exposed","message":"the deployment has no open exposure to this advisory"}} |
| AC-4.15 | advisory with no exposure of d2 -> 409 not_exposed | PASS | 409 not_exposed | 409 {"error":{"code":"not_exposed","message":"the deployment has no open exposure to this advisory"}} |
| AC-4.15 | d1 not exposed to A2 -> 409 not_exposed | PASS | 409 not_exposed | 409 {"error":{"code":"not_exposed","message":"the deployment has no open exposure to this advisory"}} |
| AC-4.15 | stale day -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 11 is before the latest accepted day 12"}} |
| AC-4.15 | stale day + not exposed -> stale_time first | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 11 is before the latest accepted day 12"}} |
| AC-4.15 | refusals changed nothing | PASS | unchanged | changed |
| AC-4.15 | ops acceptance -> 201 exact record | PASS | {"acceptance": {d1, A1, from 12, until 14}} | 201 {"acceptance":{"deployment_id":"d1","advisory_id":"A1","from":12,"until":14}} |
| AC-4.15 | same key + same body -> first response | PASS | 201 {"acceptance":{"deployment_id":"d1","advisory_id":"A1","from":12,"until":14}} | 201 {"acceptance":{"deployment_id":"d1","advisory_id":"A1","from":12,"until":14}} |
| AC-4.15 | same key + different body -> 409 idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-4.15 | team t2 for own d3, until == day, same key string as ops (caller-scoped) -> 201 | PASS | 201 | 201 {"acceptance":{"deployment_id":"d3","advisory_id":"A1","from":12,"until":12}} |
| AC-4.15 | acceptance for an exposure only open in the past -> 409 not_exposed | PASS | 409 not_exposed | 409 {"error":{"code":"not_exposed","message":"the deployment has no open exposure to this advisory"}} |
| AC-4.16 | before: d1/A1 overdue (fix_by 9 < 12), accepted_until null | PASS | [(True, None)] | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 2, 'fix_by': 9, 'exploited': False, 'overdue': True, 'accepted_until': None}] |
| AC-4.16 | now: d1/A1 accepted_until 14, overdue false; d3/A1 accepted_until 12 | PASS | 14 / 12 | ({'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 2, 'fix_by': 9, 'exploited': False, 'overdue': False, 'accepted_until': 14}, {'deployment_id': 'd3', 'advisory_id': 'A1', '... |
| AC-4.16 | summary: accepted exposures still open/exploited-counted, not overdue, weight 0 | PASS | {'day': 12, 'open_exposures': 3, 'overdue': 0, 'exploited_open': 0, 'risk': 250} | {'day': 12, 'open_exposures': 3, 'overdue': 0, 'exploited_open': 0, 'risk': 250} |
| AC-4.16 | accepted view (as_of None) == model | PASS | equal |  |
| AC-4.16 | accepted view (as_of 11) == model | PASS | equal |  |
| AC-4.16 | accepted view (as_of 12) == model | PASS | equal |  |
| AC-4.16 | day 15: d1 accepted_until 20 (highest covering); d3 acceptance ended -> null, overdue | PASS | 20 / null overdue | ({'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.2.0', 'via': ['libz'], 'opened_day': 2, 'fix_by': 9, 'exploited': True, 'overdue': False, 'accepted_until': 20}, {'deployment_id': 'd3', 'advisory_id': 'A1', 'e... |
| AC-4.16 | A29: a reopened exposure of the pair is covered (opened 16, accepted_until 20) | PASS | [('A1', 16, 20)] | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.0.0', 'via': ['libz'], 'opened_day': 16, 'fix_by': 23, 'exploited': True, 'overdue': False, 'accepted_until': 20}, {'deployment_id': 'd1', 'advisory_id': 'A2', ... |
| AC-4.16 | as_of 0..16 (accepted_until, overdue, risk) == model | PASS |  |  |
| AC-4.16 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.16 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.16 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.16 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.17 | planned upgrade not carried out: exposures, summary risk aside, deployments unchanged | PASS | unchanged | changed |
| AC-4.17 | state == model (the plan assumed nothing) | PASS | equal |  |
| AC-4.17 | the next plan plans the not-carried-out upgrade again (one wren slot, rule 4) | PASS | [('d1', 'wren', 'libz'), ('d2', 'wren', 'libz')] | ([{'deployment_id': 'd1', 'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}, {'deployment_id': 'd2', 'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}], [{'deployment_id': 'd1', 'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}, {... |
| AC-4.17 | a scan that reports no change keeps the exposure (opened_day 1) | PASS | equal |  |
| AC-4.17 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.17 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.17 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.17 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.18 | plan day 3 with d1/L accepted, d2/L acceptance over: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | plan day 3 with d1/L accepted, d2/L acceptance over: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.18 | plan day 4 with every open exposure accepted: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | plan day 4 with every open exposure accepted: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.18 | every open exposure accepted: an empty plan is legal (model has no rule-4 demand) | PASS | legal | [{'deployment_id': 'd1', 'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}, {'deployment_id': 'd2', 'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}, {'deployment_id': 'd1', 'ecosystem': 'wren', 'package': 'core', 'version': '2.0.0'}] |
| AC-4.18 | plan day 2, 1 slot: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | plan day 2, 1 slot: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.18 | plan day 3, 1 slot: may plan the same upgrade again: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | plan day 3, 1 slot: may plan the same upgrade again: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.18 | seed 1: random world == model (40 late scans, 21 amendments, 13 acceptances, 47 known reads) | PASS |  |  |
| AC-4.18 | seed 2: random world == model (30 late scans, 6 amendments, 6 acceptances, 51 known reads) | PASS |  |  |
| AC-4.18 | seed 3: random world == model (35 late scans, 22 amendments, 9 acceptances, 51 known reads) | PASS |  |  |
| AC-4.18 | seed 4: random world == model (39 late scans, 8 amendments, 10 acceptances, 52 known reads) | PASS |  |  |
| AC-4.18 | starting policy: d1/L accepted: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | starting policy: d1/L accepted: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.18 | default policy: d1/L accepted: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | default policy: d1/L accepted: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.18 | first plan after stage-3 import: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | first plan after stage-3 import: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.18 | first plan after stage-2 import: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | first plan after stage-2 import: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.18 | first plan after stage-1 import: rule 3 (stage-3 rules on what runs now) | PASS | no violation | [] |
| AC-4.18 | first plan after stage-1 import: rule 4 (open, not accepted on the plan's day, current ranges) | PASS | no violation | [] |
| AC-4.19 | stage 4 imports the stage-3 export -> 204 | PASS | 204 | 204  |
| AC-4.19 | stage-3: reads (now and every as_of 0..9) == the stage-3 service's, new null fields aside | PASS | equal | [] |
| AC-4.19 | stage-3: no acceptances (accepted_until null everywhere) | PASS | null | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.0.0', 'via': ['libz'], 'opened_day': 3, 'fix_by': 33, 'exploited': True, 'overdue': False, 'accepted_until': None}] |
| AC-4.19 | stage-3: advisories never amended or withdrawn (amended_day, withdrawn_day null) | PASS | null | [{'advisory': {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '2.0.0'}], 'severity': 70, 'likelihood': 10, 'published_day': 3, 'exploited_day': 5, 'amended_day': None, 'withdrawn_day': None}}, {'advisory':... |
| AC-4.19 | stage-3 repeats after import (byte-equal to the stage-3 service): 15 keyed requests repeated -> first status and byte-equal body | PASS | all equal | [] |
| AC-4.19 | stage-3: scan of day H-1 (8, before the document's highest day) -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 8 is before the latest accepted day 9"}} |
| AC-4.19 | stage-3: known 8 below the document's highest day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 9 to 9"}} |
| AC-4.19 | stage-3: A27 no as_of floor after a stage-3 document (as_of 6) | PASS | 200 | 200 {"exposures":[{"deployment_id":"d1","advisory_id":"A1","ecosystem":"wren","package":"libz","version":"1.0.0","via":["libz"],"opened_day":3,"fix_by":33,"exploited":true,"overdue":false,"accepted_until":null},{"deployment_id":"d1","advisory_id":"A2","ecosyst... |
| AC-4.19 | stage-3: (as_of 6, known 9) == model | PASS | equal |  |
| AC-4.19 | stage-3: after day 14, scan of day 8 (below the document's highest day) -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 8 is before day 9, the earliest a scan may be dated now"}} |
| AC-4.19 | stage-3: scan of day 9 (the floor) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d2","team_id":"t1","criticality":4,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","version":"1.2.0"}],"last_scan_day":9}} |
| AC-4.19 | stage-3: the quarter continues with stage-4 requests == model | PASS | equal |  |
| AC-4.20 | stage-3: altered document (int leaf ['version'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-3: altered document (str leaf ['format'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-3: altered document (last int leaf ['entries', 15, 'b', 'slots'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-3: altered document (extra top-level key) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-4.20 | stage-3: altered document (first top-level key removed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-3: altered document (malformed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-4.20 | stage-3: altered document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-3: altered document (list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-4.20 | stage-3: altered document (null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-4.20 | stage-3: altered document (foreign doc) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-4.20 | stage-3: altered document (not a document) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field foo"}} |
| AC-4.20 | stage-3: altered document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-3: refused documents changed nothing | PASS | unchanged | changed |
| AC-4.20 | stage-2: altered document (int leaf ['version'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-2: altered document (str leaf ['format'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-2: altered document (last int leaf ['entries', 15, 'b', 'slots'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-2: altered document (extra top-level key) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-4.20 | stage-2: altered document (first top-level key removed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-2: altered document (malformed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-4.20 | stage-2: altered document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-2: altered document (list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-4.20 | stage-2: altered document (null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-4.20 | stage-2: altered document (foreign doc) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-4.20 | stage-2: altered document (not a document) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field foo"}} |
| AC-4.20 | stage-2: altered document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-2: refused documents changed nothing | PASS | unchanged | changed |
| AC-4.20 | stage 4 imports the stage-2 export -> 204 | PASS | 204 | 204  |
| AC-4.20 | stage-2: reads (now) == the stage-2 service's, new null fields aside | PASS | equal | [] |
| AC-4.20 | stage-2: no acceptances (accepted_until null everywhere) | PASS | null | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'version': '1.0.0', 'via': ['libz'], 'opened_day': 3, 'fix_by': 33, 'exploited': True, 'overdue': False, 'accepted_until': None}] |
| AC-4.20 | stage-2: advisories never amended or withdrawn (amended_day, withdrawn_day null) | PASS | null | [{'advisory': {'advisory_id': 'A1', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '2.0.0'}], 'severity': 70, 'likelihood': 10, 'published_day': 3, 'exploited_day': 5, 'amended_day': None, 'withdrawn_day': None}}, {'advisory':... |
| AC-4.20 | stage-2 repeats after import (byte-equal to the stage-2 service): 15 keyed requests repeated -> first status and byte-equal body | PASS | all equal | [] |
| AC-4.20 | stage-2: scan of day H-1 (8, before the document's highest day) -> 200 or 409 stale_time (A27: either) | PASS | 200 \| 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 8 is before the latest accepted day 9"}} |
| AC-4.20 | stage-2: scan of day H-1 (8, before the document's highest day) | NOTE |  | 409 {"error":{"code":"stale_time","message":"day 8 is before the latest accepted day 9"}} |
| AC-4.20 | stage-2: known 8 below the document's highest day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 9 to 9"}} |
| AC-4.20 | stage-2: A27 as_of below the document's highest day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 9 to 9"}} |
| AC-4.20 | stage-2: after day 14, scan of day 8 (below the document's highest day) -> 200 or 409 stale_time (A27: either) | PASS | 200 \| 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 8 is before day 9, the earliest a scan may be dated now"}} |
| AC-4.20 | stage-2: after day 14, scan of day 8 (below the document's highest day) | NOTE |  | 409 {"error":{"code":"stale_time","message":"day 8 is before day 9, the earliest a scan may be dated now"}} |
| AC-4.20 | stage-2: scan of day 9 (the floor) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d2","team_id":"t1","criticality":4,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","version":"1.2.0"}],"last_scan_day":9}} |
| AC-4.20 | stage-2: the quarter continues with stage-4 requests == model | PASS | equal |  |
| AC-4.20 | stage-1: altered document (int leaf ['version'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-1: altered document (str leaf ['format'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-1: altered document (last int leaf ['entries', 15, 'b', 'slots'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | stage-1: altered document (extra top-level key) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-4.20 | stage-1: altered document (first top-level key removed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-1: altered document (malformed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-4.20 | stage-1: altered document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-1: altered document (list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-4.20 | stage-1: altered document (null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-4.20 | stage-1: altered document (foreign doc) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-4.20 | stage-1: altered document (not a document) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field foo"}} |
| AC-4.20 | stage-1: altered document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | stage-1: refused documents changed nothing | PASS | unchanged | changed |
| AC-4.20 | stage 4 imports the stage-1 export -> 204 | PASS | 204 | 204  |
| AC-4.20 | stage-1: reads (now) == the stage-1 service's, new null fields aside | PASS | equal | [] |
| AC-4.20 | stage-1: no acceptances (accepted_until null everywhere) | PASS | null | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'via': ['libz'], 'opened_day': 3, 'fix_by': 33, 'exploited': True, 'overdue': False, 'accepted_until': None}] |
| AC-4.20 | stage-1: advisories never amended or withdrawn (amended_day, withdrawn_day null) | PASS | null | [{'advisory': {'advisory_id': 'A1', 'ecosystem': 'plain', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': '2.0.0'}], 'severity': 70, 'likelihood': 10, 'published_day': 3, 'exploited_day': 5, 'amended_day': None, 'withdrawn_day': None}}, {'advisory'... |
| AC-4.20 | stage-1 repeats after import (byte-equal to the stage-1 service): 15 keyed requests repeated -> first status and byte-equal body | PASS | all equal | [] |
| AC-4.20 | stage-1: scan of day H-1 (8, before the document's highest day) -> 200 or 409 stale_time (A27: either) | PASS | 200 \| 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 8 is before the latest accepted day 9"}} |
| AC-4.20 | stage-1: scan of day H-1 (8, before the document's highest day) | NOTE |  | 409 {"error":{"code":"stale_time","message":"day 8 is before the latest accepted day 9"}} |
| AC-4.20 | stage-1: known 8 below the document's highest day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"known must be a day from 9 to 9"}} |
| AC-4.20 | stage-1: A27 as_of below the document's highest day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 9 to 9"}} |
| AC-4.20 | stage-1: after day 14, scan of day 8 (below the document's highest day) -> 200 or 409 stale_time (A27: either) | PASS | 200 \| 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 8 is before day 9, the earliest a scan may be dated now"}} |
| AC-4.20 | stage-1: after day 14, scan of day 8 (below the document's highest day) | NOTE |  | 409 {"error":{"code":"stale_time","message":"day 8 is before day 9, the earliest a scan may be dated now"}} |
| AC-4.20 | stage-1: scan of day 9 (the floor) -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d2","team_id":"t1","criticality":4,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"plain","package":"libz","version":"1.2.0"}],"last_scan_day":9}} |
| AC-4.20 | stage-1: the quarter continues with stage-4 requests == model | PASS | equal |  |
| AC-4.20 | stage-4 export -> 200 | PASS | 200 | 200 {"format":"exposure-export","version":4,"entries":[{"t":"reset","b":{"teams":[{"team_id":"t1","token":"tok-t1-10a49ceb"},{"team_id":"t2","token":"tok-t2-10a49ceb"}],"deployments":[{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,... |
| AC-4.20 | stage-4 document re-imported -> 204 | PASS | 204 | 204  |
| AC-4.20 | round trip: now, every as_of and every (as_of, known) pair (106 views) unchanged | PASS | equal | [] |
| AC-4.20 | after a stage-4 round trip: 25 keyed requests repeated -> first status and byte-equal body | PASS | all equal | [] |
| AC-4.20 | after round trip: amend withdrawn A2 -> 409 withdrawn | PASS | 409 withdrawn | 409 {"error":{"code":"withdrawn","message":"the advisory is withdrawn"}} |
| AC-4.20 | after round trip: flag A1 again -> 409 already_exploited | PASS | 409 already_exploited | 409 {"error":{"code":"already_exploited","message":"the advisory is already flagged exploited"}} |
| AC-4.20 | after round trip == model | PASS | equal |  |
| AC-4.20 | altered stage-4 document (int leaf ['version'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | altered stage-4 document (str leaf ['format'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | altered stage-4 document (last int leaf ['entries', 24, 'b', 'slots'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-4.20 | altered stage-4 document (extra top-level key) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-4.20 | altered stage-4 document (first top-level key removed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | altered stage-4 document (malformed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-4.20 | altered stage-4 document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-4.20 | altered stage-4 document (list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-4.20 | altered stage-4 document (null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-4.20 | altered stage-4 document (foreign doc) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-4.20 | refused documents changed nothing | PASS | unchanged | changed |
| AC-4.21 | starting policy: d1/L accepted: == stage-4 starting policy | PASS | [('d1', 'wren', 'core', '2.0.0'), ('d2', 'wren', 'libz', '2.0.0')] | matches |
| AC-4.21 | starting policy leaves the accepted d1/L off the list (d1 core, d2 libz planned) | PASS | d1 core + d2 libz | [('d1', 'core'), ('d2', 'libz')] |
| AC-4.21 | seed 2001: 250 random ops ({'compare': 26, 'asof': 52, 'known': 52, 'plans': 22, 'late': 43, 'late_refused': 6, 'amend': 13, 'withdraw': 4, 'since': 5, 'accept': 11, 'unexpected': 0, 'kept': 49}): now, as_of, (as_of, known) == model; plans legal | PASS |  |  |
| AC-4.21 | seed 2002: 250 random ops ({'compare': 26, 'asof': 52, 'known': 52, 'plans': 30, 'late': 43, 'late_refused': 7, 'amend': 16, 'withdraw': 9, 'since': 5, 'accept': 12, 'unexpected': 0, 'kept': 50}): now, as_of, (as_of, known) == model; plans legal | PASS |  |  |
| AC-4.21 | seed 2003: 250 random ops ({'compare': 26, 'asof': 51, 'known': 51, 'plans': 29, 'late': 33, 'late_refused': 9, 'amend': 13, 'withdraw': 5, 'since': 4, 'accept': 13, 'unexpected': 0, 'kept': 47}): now, as_of, (as_of, known) == model; plans legal | PASS |  |  |
| AC-4.21 | seed 2004: 250 random ops ({'compare': 26, 'asof': 51, 'known': 51, 'plans': 27, 'late': 36, 'late_refused': 5, 'amend': 10, 'withdraw': 4, 'since': 6, 'accept': 10, 'unexpected': 0, 'kept': 48}): now, as_of, (as_of, known) == model; plans legal | PASS |  |  |
| AC-4.22 | stage-3 import within 10 s | PASS | < 10 s | 11 ms |
| AC-4.22 | stage-2 import within 10 s | PASS | < 10 s | 11 ms |
| AC-4.22 | stage-1 import within 10 s | PASS | < 10 s | 18 ms |
| AC-4.22 | import within 10 s | PASS | < 10 s | 10 ms |
| AC-4.23 | healthy after SIGKILL within 60 s | PASS | <= 60 s | 1.5593559859553352 |
| AC-4.23 | after SIGKILL: now, every as_of, every (as_of, known) (106 views) unchanged | PASS | equal | [] |
| AC-4.23 | after SIGKILL: 25 keyed requests repeated -> first status and byte-equal body | PASS | all equal | [] |
| AC-4.23 | kill right after a amendment: repeat returns the first response | PASS | 200 {"advisory":{"advisory_id":"A5","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":99,"likelihood":100,"pu | 200 {"advisory":{"advisory_id":"A5","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":99,"likelihood":100,"pu |
| AC-4.23 | kill right after a amendment: reads (now, as_of, known) unchanged | PASS | equal | [] |
| AC-4.23 | kill right after a exploited with since: repeat returns the first response | PASS | 200 {"advisory":{"advisory_id":"A5","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":99,"likelihood":100,"pu | 200 {"advisory":{"advisory_id":"A5","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":99,"likelihood":100,"pu |
| AC-4.23 | kill right after a exploited with since: reads (now, as_of, known) unchanged | PASS | equal | [] |
| AC-4.23 | kill right after a late scan: repeat returns the first response | PASS | 200 {"deployment":{"deployment_id":"d2","team_id":"t1","criticality":1,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","ver | 200 {"deployment":{"deployment_id":"d2","team_id":"t1","criticality":1,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"wren","package":"libz","ver |
| AC-4.23 | kill right after a late scan: reads (now, as_of, known) unchanged | PASS | equal | [] |
| AC-4.23 | kill right after a acceptance: repeat returns the first response | PASS | 201 {"acceptance":{"deployment_id":"d3","advisory_id":"A5","from":12,"until":15}} | 201 {"acceptance":{"deployment_id":"d3","advisory_id":"A5","from":12,"until":15}} |
| AC-4.23 | kill right after a acceptance: reads (now, as_of, known) unchanged | PASS | equal | [] |
| AC-4.23 | kill right after a withdrawal: repeat returns the first response | PASS | 200 {"advisory":{"advisory_id":"A5","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":99,"likelihood":100,"pu | 200 {"advisory":{"advisory_id":"A5","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":99,"likelihood":100,"pu |
| AC-4.23 | kill right after a withdrawal: reads (now, as_of, known) unchanged | PASS | equal | [] |
| AC-4.23 | after kills == model | PASS | equal |  |
| AC-4.24 | 50 concurrent amendments, one key: identical 200 | PASS | 1 distinct 200 | [200] |
| AC-4.24 | 50 concurrent acceptances, one key: identical 201 | PASS | 1 distinct 201 | [201] |
| AC-4.24 | 50 concurrent late scans, one key: identical 200 | PASS | 1 distinct 200 | [200] |
| AC-4.24 | 50 concurrent flags with since, one key: identical 200 | PASS | 1 distinct 200 | [200] |
| AC-4.24 | 50 concurrent withdrawals, one key: identical 200 | PASS | 1 distinct 200 | [200] |
| AC-4.24 | 50 concurrent withdrawals of one advisory, different keys: one 200, 49 withdrawn | PASS | 1 + 49 | [(200, None), (409, 'withdrawn'), (409, 'withdrawn'), (409, 'withdrawn')] |
| AC-4.24 | 50 concurrent flags with since, different keys: one 200, 49 already_exploited | PASS | 1 + 49 | [(200, None), (409, 'already_exploited'), (409, 'already_exploited'), (409, 'already_exploited')] |
| AC-4.24 | 50 concurrent acceptances of one pair, different keys -> all 201 (A29: overlapping count) | PASS | 201 x50 | [] |
| AC-4.24 | 50 in flight: late scans (days 6..19, 20 deployments), amendments, known reads -> writes 2xx | PASS | 2xx | [] |
| AC-4.24 | (as_of, known < highest) reads during concurrent writes == the same reads before | PASS | unchanged | [] |
| AC-4.24 | state, as_of and known after concurrency == model | PASS | equal |  |

## Latency (ms) per endpoint

| endpoint | n | median | p95 | max |
|---|---|---|---|---|
| GET /_test/export | 1 | 1.6 | 1.6 | 1.6 |
| GET /advisories/{id} | 71 | 1.4 | 2.6 | 3.2 |
| GET /deployments/{id} | 1548 | 1.1 | 2.2 | 12.8 |
| GET /exposures | 5067 | 1.2 | 2.3 | 57.7 |
| GET /health | 7 | 34.7 | 45.4 | 45.4 |
| GET /summary | 1976 | 1.1 | 2.2 | 54.4 |
| POST /_test/import | 50 | 1.4 | 10.6 | 17.9 |
| POST /_test/reset | 21 | 14.0 | 20.6 | 24.3 |
| POST /acceptances | 225 | 8.5 | 38.4 | 59.2 |
| POST /advisories | 111 | 5.6 | 9.2 | 12.1 |
| POST /advisories/{id}/amendments | 202 | 6.0 | 27.8 | 48.3 |
| POST /advisories/{id}/exploited | 160 | 14.6 | 37.8 | 45.3 |
| POST /advisories/{id}/withdrawal | 142 | 15.9 | 34.8 | 42.5 |
| POST /deployments/{id}/changes | 36 | 5.6 | 10.2 | 14.5 |
| POST /deployments/{id}/scans | 587 | 5.8 | 21.2 | 50.7 |
| POST /freezes | 39 | 5.4 | 11.8 | 17.8 |
| POST /plans | 118 | 5.8 | 9.8 | 16.2 |
| POST /releases | 410 | 5.7 | 14.2 | 18.9 |
| POST /tokens | 1 | 7.3 | 7.3 | 7.3 |
| POST /yanks | 44 | 5.7 | 10.2 | 16.0 |
