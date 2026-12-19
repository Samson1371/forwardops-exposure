# s2_ac.py results

base http://127.0.0.1:28080  container vs4  start None  s1 http://127.0.0.1:28084  rows {'PASS': 569, 'FAIL': 0, 'NOTE': 2}

## Verdict per AC

| AC | Result |
|---|---|
| AC-2.1 | PASS |
| AC-2.2 | PASS |
| AC-2.3 | PASS |
| AC-2.4 | PASS |
| AC-2.5 | PASS |
| AC-2.6 | PASS |
| AC-2.7 | PASS |
| AC-2.9 | PASS |
| AC-2.11 | PASS |
| AC-2.13 | PASS |
| AC-2.14 | PASS |
| AC-2.15 | PASS |
| AC-2.16 | PASS |
| AC-2.17 | PASS |
| AC-2.18 | PASS |
| AC-2.19 | PASS |
| AC-2.20 | PASS |
| AC-2.21 | PASS |
| AC-2.22 | PASS |
| AC-2.23 | PASS |
| AC-2.24 | PASS |
| AC-2.25 | PASS |
| AC-2.26 | PASS |
| AC-2.37 | PASS |
| AC-2.38 | PASS |

## Failures and notes

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-2.5 | repeated ecosystem parameter (not specified) | NOTE |  | 200 {"exposures":[{"deployment_id":"d01","advisory_id":"A10","ecosystem":"wren","package":"ssl","version":"1.0.2-x-y.a1" |
| AC-2.17 | slots 1: heron upgrades chosen | NOTE |  | 8 upgrades, heron versions ['2.1'] |

## All checks

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-2.1 | release in plain -> 201 with ecosystem | PASS | 201 ecosystem plain | 201 {"release":{"ecosystem":"plain","package":"libz","version":"1.0.0","day":0,"requires":[]}} |
| AC-2.1 | release in wren -> 201 with ecosystem | PASS | 201 ecosystem wren | 201 {"release":{"ecosystem":"wren","package":"libz","version":"1.0.0","day":0,"requires":[]}} |
| AC-2.1 | release in heron -> 201 with ecosystem | PASS | 201 ecosystem heron | 201 {"release":{"ecosystem":"heron","package":"libz","version":"1.0.0","day":0,"requires":[]}} |
| AC-2.1 | release in crane -> 201 with ecosystem | PASS | 201 ecosystem crane | 201 {"release":{"ecosystem":"crane","package":"libz","version":"1.0.0","day":0,"requires":[]}} |
| AC-2.1 | release without ecosystem -> plain, and the answer names it (AC-2.3) | PASS | 201 ecosystem plain | 201 {"release":{"ecosystem":"plain","package":"noeco","version":"1.0.0","day":0,"requires":[]}} |
| AC-2.1 | release ecosystem 'Plain' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem 'Plain' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem 'Plain' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem 'Plain' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem 'WREN' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem 'WREN' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem 'WREN' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem 'WREN' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem '' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem 'pip' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem 'pip' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem 'pip' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem 'pip' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem ' heron' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem ' heron' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem ' heron' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem ' heron' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem 'crane ' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem 'crane ' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem 'crane ' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem 'crane ' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem None -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem None -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem None -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem None -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem 1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem 1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem 1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem 1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem True -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem True -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem True -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem True -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem ['plain'] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem ['plain'] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem ['plain'] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem ['plain'] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | release ecosystem {'e': 'plain'} -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | advisory ecosystem {'e': 'plain'} -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | scan entry ecosystem {'e': 'plain'} -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.1 | yank ecosystem {'e': 'plain'} -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.2 | same name, plain release again without field -> already_released | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-2.2 | scan lists libz in wren, crane and plain -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"crane","package":"libz","version":"1.0.0"},{"ecosystem":"plain","package":"libz","version":"1.0.0"},{"ecosystem":"wren","package":"libz",... |
| AC-2.2 | scan with the same (ecosystem, name) twice [{'ecosystem': 'wren', 'package': 'libz', 'version': '1.0.0'}, {'ecosystem': 'wren', 'package': 'libz', 'version': '1.0.0'}] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package wren libz is listed twice"}} |
| AC-2.2 | scan with the same (ecosystem, name) twice [{'package': 'libz', 'version': '1.0.0'}, {'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0'}] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package libz is listed twice"}} |
| AC-2.2 | scan with the same (ecosystem, name) twice [{'ecosystem': 'heron', 'package': 'libz', 'version': '1.0.0'}, {'ecosystem': 'heron', 'package': 'libz', 'version': '1.0.0'}] -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package heron libz is listed twice"}} |
| AC-2.2 | scan heron 'only' 1.0 released only in crane -> unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"heron only 1.0 has not been released"}} |
| AC-2.2 | scan plain 'only' -> unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"only 1.0.0 has not been released"}} |
| AC-2.2 | wren advisory opens only the wren libz exposure, plain only plain, heron none | PASS | [{'deployment_id': 'd1', 'advisory_id': 'AP', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'opened_day': 2, 'fix_by': 92, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AW', 'ecosystem': 'wren', 'package': 'libz'... | [{'deployment_id': 'd1', 'advisory_id': 'AP', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'opened_day': 2, 'fix_by': 92, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AW', 'ecosystem': 'wren', 'package': 'libz'... |
| AC-2.3 | advisory POST answer carries ecosystem | PASS | {'advisory_id': 'AW', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': None}], 'severity': 50, 'likelihood': 10, 'published_day': 2, 'exploited_day': None} | 201 {"advisory":{"advisory_id":"AW","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":50,"likelihood":10,"published_day":2,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-2.3 | advisory GET carries ecosystem | PASS | {'advisory_id': 'AW', 'ecosystem': 'wren', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': None}], 'severity': 50, 'likelihood': 10, 'published_day': 2, 'exploited_day': None} | 200 {"advisory":{"advisory_id":"AW","ecosystem":"wren","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":50,"likelihood":10,"published_day":2,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-2.3 | advisory without ecosystem answers ecosystem plain | PASS | {'advisory_id': 'AP', 'ecosystem': 'plain', 'package': 'libz', 'ranges': [{'introduced': None, 'fixed': None}], 'severity': 50, 'likelihood': 10, 'published_day': 2, 'exploited_day': None} | 201 {"advisory":{"advisory_id":"AP","ecosystem":"plain","package":"libz","ranges":[{"introduced":null,"fixed":null}],"severity":50,"likelihood":10,"published_day":2,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-2.3 | exposure records carry ecosystem | PASS | [{'deployment_id': 'd1', 'advisory_id': 'AP', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'opened_day': 2, 'fix_by': 92, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AW', 'ecosystem': 'wren', 'package': 'libz'... | [{'deployment_id': 'd1', 'advisory_id': 'AP', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'opened_day': 2, 'fix_by': 92, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AW', 'ecosystem': 'wren', 'package': 'libz'... |
| AC-2.3 | GET deployment: packages entries carry ecosystem, exact record | PASS | {'deployment_id': 'd3', 'team_id': 't2', 'criticality': 5, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'ecosystem': 'crane', 'package': 'a', 'version': '1'}, {'ecosystem': 'crane', 'package': 'z', 'version': '1'}, {'ecosystem': 'heron', 'package': 'a', 've... | 200 {"deployment":{"deployment_id":"d3","team_id":"t2","criticality":5,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"crane","package":"a","version":"1"},{"ecosystem":"crane","package":"z","version":"1"},{"ecosystem":"heron","package":"a","version":"1"},{... |
| AC-2.4 | packages ordered by ecosystem name then package name (string order) | PASS | [['crane', 'a'], ['crane', 'z'], ['heron', 'a'], ['heron', 'a-b'], ['heron', 'a0'], ['heron', 'a1'], ['plain', 'a'], ['wren', 'b'], ['wren', 'libz']] | [['crane', 'a'], ['crane', 'z'], ['heron', 'a'], ['heron', 'a-b'], ['heron', 'a0'], ['heron', 'a1'], ['plain', 'a'], ['wren', 'b'], ['wren', 'libz']] |
| AC-2.5 | ecosystem=plain: paged walk (limit 7) == only plain exposures in order | PASS | 30 |  |
| AC-2.5 | ecosystem=plain as team t2 (limit 3) == own plain exposures | PASS | 9 |  |
| AC-2.5 | ecosystem=plain&deployment_id=d03 == model | PASS | 3 |  |
| AC-2.5 | ecosystem=wren: paged walk (limit 7) == only wren exposures in order | PASS | 48 |  |
| AC-2.5 | ecosystem=wren as team t2 (limit 3) == own wren exposures | PASS | 21 |  |
| AC-2.5 | ecosystem=wren&deployment_id=d03 == model | PASS | 3 |  |
| AC-2.5 | ecosystem=heron: paged walk (limit 7) == only heron exposures in order | PASS | 45 |  |
| AC-2.5 | ecosystem=heron as team t2 (limit 3) == own heron exposures | PASS | 18 |  |
| AC-2.5 | ecosystem=heron&deployment_id=d03 == model | PASS | 6 |  |
| AC-2.5 | ecosystem=crane: paged walk (limit 7) == only crane exposures in order | PASS | 39 |  |
| AC-2.5 | ecosystem=crane as team t2 (limit 3) == own crane exposures | PASS | 12 |  |
| AC-2.5 | ecosystem=crane&deployment_id=d03 == model | PASS | 0 |  |
| AC-2.5 | ecosystem + after + limit: next two heron exposures, has_more true | PASS | [{'deployment_id': 'd01', 'advisory_id': 'A15', 'ecosystem': 'heron', 'package': 'libz', 'version': '1!0.2', 'opened_day': 2, 'fix_by': 92, 'exploited': False, 'overdue': False}, {'deployment_id': 'd01', 'advisory_id': 'A16', 'ecosystem': 'heron', 'package': '... | 200 {"exposures":[{"deployment_id":"d01","advisory_id":"A15","ecosystem":"heron","package":"libz","version":"1!0.2","via":["libz"],"opened_day":2,"fix_by":92,"exploited":false,"overdue":false,"accepted_until":null},{"deployment_id":"d01","advisory_id":"A16","e... |
| AC-2.5 | GET /exposures?ecosystem='' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.5 | GET /exposures?ecosystem='Plain' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.5 | GET /exposures?ecosystem='pip' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.5 | GET /exposures?ecosystem='plain ' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.5 | GET /exposures?ecosystem='PLAIN' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.5 | GET /exposures?ecosystem='x' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.5 | A17: invalid ecosystem + unknown deployment_id -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.5 | A17: invalid ecosystem + another team's deployment (team t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"ecosystem must be one of plain, wren, heron, crane"}} |
| AC-2.5 | valid ecosystem + unknown deployment_id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-2.5 | valid ecosystem + another team's deployment (team t1) -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-2.5 | repeated ecosystem parameter (not specified) | NOTE |  | 200 {"exposures":[{"deployment_id":"d01","advisory_id":"A10","ecosystem":"wren","package":"ssl","version":"1.0.2-x-y.a1" |
| AC-2.6 | plain valid '0.0.0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"v1","version":"0.0.0","day":0,"requires":[]}} |
| AC-2.6 | plain valid '1.10.0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"v2","version":"1.10.0","day":0,"requires":[]}} |
| AC-2.6 | plain valid '999999999.999999999.999999999': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"v3","version":"999999999.999999999.999999999","day":0,"requires":[]}} |
| AC-2.6 | plain valid '10.0.1': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"plain","package":"v4","version":"10.0.1","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.4.0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v5","version":"1.4.0","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.4.0-rc.2': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v6","version":"1.4.0-rc.2","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.4.0+exp.7': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v7","version":"1.4.0+exp.7","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.4.0-rc.2+exp.7': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v8","version":"1.4.0-rc.2+exp.7","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.0.0-0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v9","version":"1.0.0-0","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.0.0--': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v10","version":"1.0.0--","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.0.0-x-y.0.A': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v11","version":"1.0.0-x-y.0.A","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.0.0+001': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v12","version":"1.0.0+001","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.0.0+-': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v13","version":"1.0.0+-","day":0,"requires":[]}} |
| AC-2.6 | wren valid '1.0.0-999999999': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v14","version":"1.0.0-999999999","day":0,"requires":[]}} |
| AC-2.6 | wren valid '0.0.0-a.b.c.d.e': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v15","version":"0.0.0-a.b.c.d.e","day":0,"requires":[]}} |
| AC-2.6 | wren valid '999999999.0.0-Z9': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v16","version":"999999999.0.0-Z9","day":0,"requires":[]}} |
| AC-2.6 | heron valid '2.0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v17","version":"2.0","day":0,"requires":[]}} |
| AC-2.6 | heron valid '1.4.2': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v18","version":"1.4.2","day":0,"requires":[]}} |
| AC-2.6 | heron valid '1!0.3': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v19","version":"1!0.3","day":0,"requires":[]}} |
| AC-2.6 | heron valid '2.0rc1': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v20","version":"2.0rc1","day":0,"requires":[]}} |
| AC-2.6 | heron valid '2.0.post3': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v21","version":"2.0.post3","day":0,"requires":[]}} |
| AC-2.6 | heron valid '3.1.dev0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v22","version":"3.1.dev0","day":0,"requires":[]}} |
| AC-2.6 | heron valid '1.2.3.4.5': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v23","version":"1.2.3.4.5","day":0,"requires":[]}} |
| AC-2.6 | heron valid '0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v24","version":"0","day":0,"requires":[]}} |
| AC-2.6 | heron valid '7': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v25","version":"7","day":0,"requires":[]}} |
| AC-2.6 | heron valid '999999999!1': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v26","version":"999999999!1","day":0,"requires":[]}} |
| AC-2.6 | heron valid '1.0a0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v27","version":"1.0a0","day":0,"requires":[]}} |
| AC-2.6 | heron valid '1.0b999999999': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v28","version":"1.0b999999999","day":0,"requires":[]}} |
| AC-2.6 | heron valid '1.2.3.4.5rc1': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v29","version":"1.2.3.4.5rc1","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1.2': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v30","version":"1.2","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1.2-3': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v31","version":"1.2-3","day":0,"requires":[]}} |
| AC-2.6 | crane valid '2:0.9~rc1-1': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v32","version":"2:0.9~rc1-1","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1.10+dfsg.1': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v33","version":"1.10+dfsg.1","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v34","version":"1","day":0,"requires":[]}} |
| AC-2.6 | crane valid '0001': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v35","version":"0001","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1.000000001': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v36","version":"1.000000001","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1~': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v37","version":"1~","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1+': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v38","version":"1+","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1.2-a': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v39","version":"1.2-a","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1.2-~': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v40","version":"1.2-~","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1A.b': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v41","version":"1A.b","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1.2-3.4+5~6': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v42","version":"1.2-3.4+5~6","day":0,"requires":[]}} |
| AC-2.6 | crane valid '999999999:1': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v43","version":"999999999:1","day":0,"requires":[]}} |
| AC-2.6 | crane valid '0:0': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v44","version":"0:0","day":0,"requires":[]}} |
| AC-2.6 | crane valid '1.2-000000009': release -> 201, text kept | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v45","version":"1.2-000000009","day":0,"requires":[]}} |
| AC-2.6 | wren 64-char version: release -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v46","version":"1.0.0-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","day":0,"requires":[]}} |
| AC-2.6 | wren 65-char version: release -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a wren version"}} |
| AC-2.6 | wren 64-char version: release -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"v48","version":"1.0.0+bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","day":0,"requires":[]}} |
| AC-2.6 | wren 65-char version: release -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a wren version"}} |
| AC-2.6 | heron 64-char version: release -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"v50","version":"123456789!123456789.123456789.123456789.123456789.1.post12345678","day":0,"requires":[]}} |
| AC-2.6 | heron 65-char version: release -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a heron version"}} |
| AC-2.6 | crane 64-char version: release -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v52","version":"1.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa1","day":0,"requires":[]}} |
| AC-2.6 | crane 65-char version: release -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a crane version"}} |
| AC-2.6 | crane 64-char version: release -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"crane","package":"v54","version":"1-rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr","day":0,"requires":[]}} |
| AC-2.6 | crane 65-char version: release -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a crane version"}} |
| AC-2.6 | plain invalid '1.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '1.0.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '01.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '1.00.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '1.0.0-rc.1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid 'v1.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '1000000000.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid ' 1.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '1.0.0 ' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '1..0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '1.0.0+b' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '-1.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid '1.0.a' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '01.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.00' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0+' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-01' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-a..b' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-a_b' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-1000000000' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0+a..b' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-a+' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid 'v1.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0 ' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0++a' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-.a' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-a.' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-a+b+c' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-a b' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1.0.0.0.0.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '01.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1.01' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0rc' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0-rc1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0.rc1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0post1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0.post' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1!' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '!1.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '01!1.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0rc1.post1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0a1b1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1.0.dev1.post1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0RC1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0 ' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid 'v2.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0.' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1.0a01' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1000000000' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1.0c1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1.0.post01' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '2.0+local' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '1!2!3' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid 'a1.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.0-' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.0-1-2' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.0_1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid ':1.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '01:1.0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1:' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.0 ' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1234567890' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.1234567890' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.0-1234567890' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1:1:1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '-1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '~1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '.1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.0-a-b' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1,0' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.0/1' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid '1.0.0+bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid '123456789!123456789.123456789.123456789.123456789.1.post123456789' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa11' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid '1-rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr' -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain version null -> 422 at release, yank, scan | PASS | 422 x3 | [] |
| AC-2.6 | plain invalid 1 -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid 1.0 -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid ['1.0.0'] -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | plain invalid True -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren version null -> 422 at release, yank, scan | PASS | 422 x3 | [] |
| AC-2.6 | wren invalid 1 -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid 1.0 -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid ['1.0.0'] -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | wren invalid True -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron version null -> 422 at release, yank, scan | PASS | 422 x3 | [] |
| AC-2.6 | heron invalid 1 -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid 1.0 -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid ['1.0.0'] -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | heron invalid True -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane version null -> 422 at release, yank, scan | PASS | 422 x3 | [] |
| AC-2.6 | crane invalid 1 -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid 1.0 -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid ['1.0.0'] -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | crane invalid True -> 422 at release, yank, scan, both range bounds | PASS | 422 x5 | [] |
| AC-2.6 | range bound '2.0' checked in the advisory's ecosystem plain -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-2.6 | range bound '1.0.0-rc.1' checked in the advisory's ecosystem heron -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a heron version"}} |
| AC-2.6 | range bound '1:1.0' checked in the advisory's ecosystem wren -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a wren version"}} |
| AC-2.6 | range bound '1.0.0-1' checked in the advisory's ecosystem plain -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-2.6 | range bound '1!0' checked in the advisory's ecosystem crane -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a crane version"}} |
| AC-2.6 | range bound '1~rc1' checked in the advisory's ecosystem heron -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a heron version"}} |
| AC-2.6 | range bound '1.0' checked in the advisory's ecosystem wren -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a wren version"}} |
| AC-2.6 | wren 64-char range bound accepted | PASS | 201 | 201 {"advisory":{"advisory_id":"L56","ecosystem":"wren","package":"surf","ranges":[{"introduced":"1.0.0-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":null,"amended_day":... |
| AC-2.6 | wren 64-char range bound accepted | PASS | 201 | 201 {"advisory":{"advisory_id":"L57","ecosystem":"wren","package":"surf","ranges":[{"introduced":"1.0.0+bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb","fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":null,"amended_day":... |
| AC-2.6 | heron 64-char range bound accepted | PASS | 201 | 201 {"advisory":{"advisory_id":"L58","ecosystem":"heron","package":"surf","ranges":[{"introduced":"123456789!123456789.123456789.123456789.123456789.1.post12345678","fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":null,"amended_day"... |
| AC-2.6 | crane 64-char range bound accepted | PASS | 201 | 201 {"advisory":{"advisory_id":"L59","ecosystem":"crane","package":"surf","ranges":[{"introduced":"1.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa1","fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":null,"amended_day"... |
| AC-2.6 | crane 64-char range bound accepted | PASS | 201 | 201 {"advisory":{"advisory_id":"L60","ecosystem":"crane","package":"surf","ranges":[{"introduced":"1-rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr","fixed":null}],"severity":1,"likelihood":1,"published_day":0,"exploited_day":null,"amended_day"... |
| AC-2.6 | refused requests changed nothing (state == model) | PASS | equal |  |
| AC-2.7 | plain: 6 spec-table pairs ordered as the spec says (range accept/refuse both ways, already_released iff same version) | PASS | all | [] |
| AC-2.7 | plain: 150 random pairs ordered as the oracle (range accept/refuse) | PASS | all | [] |
| AC-2.9 | wren: 25 spec-table pairs ordered as the spec says (range accept/refuse both ways, already_released iff same version) | PASS | all | [] |
| AC-2.9 | wren: 150 random pairs ordered as the oracle (range accept/refuse) | PASS | all | [] |
| AC-2.11 | heron: 24 spec-table pairs ordered as the spec says (range accept/refuse both ways, already_released iff same version) | PASS | all | [] |
| AC-2.11 | heron: 150 random pairs ordered as the oracle (range accept/refuse) | PASS | all | [] |
| AC-2.13 | crane: 32 spec-table pairs ordered as the spec says (range accept/refuse both ways, already_released iff same version) | PASS | all | [] |
| AC-2.13 | crane: 150 random pairs ordered as the oracle (range accept/refuse) | PASS | all | [] |
| AC-2.14 | plain: already_released exactly when the same version (any spelling) | PASS | all | [] |
| AC-2.14 | wren: already_released exactly when the same version (any spelling) | PASS | all | [] |
| AC-2.14 | heron: already_released exactly when the same version (any spelling) | PASS | all | [] |
| AC-2.14 | crane: already_released exactly when the same version (any spelling) | PASS | all | [] |
| AC-2.14 | scan of same versions written differently -> 200 (released by same version) | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"crane","package":"ssl","version":"0:1.02-0"},{"ecosystem":"heron","package":"libz","version":"2.0.0"},{"ecosystem":"wren","package":"w","... |
| AC-2.14 | seed 1: 51 random plans / 17 yanks / 14 freezes as the oracle | PASS |  |  |
| AC-2.14 | seed 2: 47 random plans / 18 yanks / 19 freezes as the oracle | PASS |  |  |
| AC-2.14 | seed 3: 42 random plans / 27 yanks / 12 freezes as the oracle | PASS |  |  |
| AC-2.14 | seed 4: 52 random plans / 26 yanks / 13 freezes as the oracle | PASS |  |  |
| AC-2.15 | plain: introduced must be older than fixed in the ecosystem order (same -> 422) | PASS | all | [] |
| AC-2.15 | wren: introduced must be older than fixed in the ecosystem order (same -> 422) | PASS | all | [] |
| AC-2.15 | heron: introduced must be older than fixed in the ecosystem order (same -> 422) | PASS | all | [] |
| AC-2.15 | crane: introduced must be older than fixed in the ecosystem order (same -> 422) | PASS | all | [] |
| AC-2.15 | plain: range membership in ecosystem order (8 versions x 12 advisories) == model | PASS | equal |  |
| AC-2.15 | wren: range membership in ecosystem order (8 versions x 12 advisories) == model | PASS | equal |  |
| AC-2.15 | heron: range membership in ecosystem order (8 versions x 12 advisories) == model | PASS | equal |  |
| AC-2.15 | crane: range membership in ecosystem order (8 versions x 12 advisories) == model | PASS | equal |  |
| AC-2.16 | deployment packages keep the scan's text | PASS | {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'ecosystem': 'crane', 'package': 'ssl', 'version': '0:1.02-0'}, {'ecosystem': 'heron', 'package': 'libz', 'version': '2.0.0'}, {'ecosystem': 'wren', 'pac... | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"crane","package":"ssl","version":"0:1.02-0"},{"ecosystem":"heron","package":"libz","version":"2.0.0"},{"ecosystem":"wren","package":"w","... |
| AC-2.16 | ranges kept as published | PASS | [{'introduced': '1.0.0.0', 'fixed': '2.1'}] | 200 {"advisory":{"advisory_id":"AH","ecosystem":"heron","package":"libz","ranges":[{"introduced":"1.0.0.0","fixed":"2.1"}],"severity":95,"likelihood":1,"published_day":2,"exploited_day":null,"amended_day":null,"withdrawn_day":null}} |
| AC-2.16 | exposure versions as the latest scan wrote them | PASS | [{'deployment_id': 'd1', 'advisory_id': 'AC', 'ecosystem': 'crane', 'package': 'ssl', 'version': '0:1.02-0', 'opened_day': 2, 'fix_by': 32, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AH', 'ecosystem': 'heron', 'package': 'li... | [{'deployment_id': 'd1', 'advisory_id': 'AC', 'ecosystem': 'crane', 'package': 'ssl', 'version': '0:1.02-0', 'opened_day': 2, 'fix_by': 32, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AH', 'ecosystem': 'heron', 'package': 'li... |
| AC-2.16 | respelling-only scan: exposure text updated; opened_day and fix_by unchanged | PASS | [{'deployment_id': 'd1', 'advisory_id': 'AC', 'ecosystem': 'crane', 'package': 'ssl', 'version': '1.2', 'opened_day': 2, 'fix_by': 32, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AH', 'ecosystem': 'heron', 'package': 'libz', ... | [{'deployment_id': 'd1', 'advisory_id': 'AC', 'ecosystem': 'crane', 'package': 'ssl', 'version': '1.2', 'opened_day': 2, 'fix_by': 32, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AH', 'ecosystem': 'heron', 'package': 'libz', ... |
| AC-2.16 | deployment record after respelling | PASS | {'deployment_id': 'd1', 'team_id': 't1', 'criticality': 3, 'windows': [0, 1, 2, 3, 4, 5, 6], 'packages': [{'ecosystem': 'crane', 'package': 'ssl', 'version': '1.2'}, {'ecosystem': 'heron', 'package': 'libz', 'version': '0!2.0'}, {'ecosystem': 'wren', 'package'... | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"crane","package":"ssl","version":"1.2"},{"ecosystem":"heron","package":"libz","version":"0!2.0"},{"ecosystem":"wren","package":"w","versi... |
| AC-2.16 | seed 1: 300 random ops over 4 ecosystems ({'compare': 60, 'plans': 51, 'unexpected': 0, 'yanks': 17, 'freezes': 14, 'respell': 140}): state == model, plans legal and full | PASS |  |  |
| AC-2.16 | seed 2: 300 random ops over 4 ecosystems ({'compare': 61, 'plans': 47, 'unexpected': 0, 'yanks': 18, 'freezes': 19, 'respell': 126}): state == model, plans legal and full | PASS |  |  |
| AC-2.16 | seed 3: 300 random ops over 4 ecosystems ({'compare': 60, 'plans': 42, 'unexpected': 0, 'yanks': 27, 'freezes': 12, 'respell': 136}): state == model, plans legal and full | PASS |  |  |
| AC-2.16 | seed 4: 300 random ops over 4 ecosystems ({'compare': 61, 'plans': 52, 'unexpected': 0, 'yanks': 26, 'freezes': 13, 'respell': 99}): state == model, plans legal and full | PASS |  |  |
| AC-2.17 | slots 0: 0 upgrades take 0 slots (0 plain) <= 0 | PASS | <= 0 | 0 |
| AC-2.17 | slots 1: 8 upgrades take 1 slots (0 plain) <= 1 | PASS | <= 1 | 1 |
| AC-2.17 | slots 2: 16 upgrades take 2 slots (0 plain) <= 2 | PASS | <= 2 | 2 |
| AC-2.17 | slots 3: 24 upgrades take 3 slots (0 plain) <= 3 | PASS | <= 3 | 3 |
| AC-2.17 | slots 4: 25 upgrades take 4 slots (1 plain) <= 4 | PASS | <= 4 | 4 |
| AC-2.17 | slots 5: 26 upgrades take 5 slots (2 plain) <= 5 | PASS | <= 5 | 5 |
| AC-2.17 | slots 9: 30 upgrades take 9 slots (6 plain) <= 9 | PASS | <= 9 | 9 |
| AC-2.17 | slots 12: 32 upgrades take 11 slots (8 plain) <= 12 | PASS | <= 12 | 11 |
| AC-2.17 | slots 1000: 32 upgrades take 11 slots (8 plain) <= 1000 | PASS | <= 1000 | 11 |
| AC-2.17 | slots 1: heron upgrades chosen | NOTE |  | 8 upgrades, heron versions ['2.1'] |
| AC-2.17 | seed 1: 51 random plans / 17 yanks / 14 freezes as the oracle | PASS |  |  |
| AC-2.17 | seed 2: 47 random plans / 18 yanks / 19 freezes as the oracle | PASS |  |  |
| AC-2.17 | seed 3: 42 random plans / 27 yanks / 12 freezes as the oracle | PASS |  |  |
| AC-2.17 | seed 4: 52 random plans / 26 yanks / 13 freezes as the oracle | PASS |  |  |
| AC-2.18 | plan after a yank by another spelling: legal and full | PASS | no violation | [] |
| AC-2.18 | slot world, slots 0: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world, slots 1: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world, slots 2: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world, slots 3: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world, slots 4: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world, slots 5: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world, slots 9: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world, slots 12: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world, slots 1000: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | slot world with 2.0.1, slots 1: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after yank of 2.0 (3.0 left): rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after yank of 2.0 and 3.0: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | new release 3.1 after yanks: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 10: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 11: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 12: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 13: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 14: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 15: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 16: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 17: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 19: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | freeze plan day 20: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | day 26 (d4 window 5, frozen): rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | seed 1: 51 random plans / 17 yanks / 14 freezes as the oracle | PASS |  |  |
| AC-2.18 | seed 2: 47 random plans / 18 yanks / 19 freezes as the oracle | PASS |  |  |
| AC-2.18 | seed 3: 42 random plans / 27 yanks / 12 freezes as the oracle | PASS |  |  |
| AC-2.18 | seed 4: 52 random plans / 26 yanks / 13 freezes as the oracle | PASS |  |  |
| AC-2.18 | first plan after stage-1 import: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after stage-2 round trip: plan day 5: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after stage-2 round trip: plan day 6: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after stage-2 round trip: plan day 7: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after SIGKILL: plan day 5: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after SIGKILL: plan day 6: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after SIGKILL: plan day 7: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after concurrent yanks/freezes, day 3: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.18 | after concurrent yanks/freezes, day 4: rule 3 (legal, slots counted) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 0: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 1: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 2: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 3: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 4: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 5: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 9: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 12: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world, slots 1000: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | slot world with 2.0.1, slots 1: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after yank of 2.0 (3.0 left): rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after yank of 2.0 and 3.0: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | new release 3.1 after yanks: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 10: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 11: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 12: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 13: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 14: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 15: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 16: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 17: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 19: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | freeze plan day 20: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | day 26 (d4 window 5, frozen): rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | seed 1: 51 random plans / 17 yanks / 14 freezes as the oracle | PASS |  |  |
| AC-2.19 | seed 2: 47 random plans / 18 yanks / 19 freezes as the oracle | PASS |  |  |
| AC-2.19 | seed 3: 42 random plans / 27 yanks / 12 freezes as the oracle | PASS |  |  |
| AC-2.19 | seed 4: 52 random plans / 26 yanks / 13 freezes as the oracle | PASS |  |  |
| AC-2.19 | first plan after stage-1 import: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after stage-2 round trip: plan day 5: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after stage-2 round trip: plan day 6: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after stage-2 round trip: plan day 7: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after SIGKILL: plan day 5: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after SIGKILL: plan day 6: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after SIGKILL: plan day 7: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after concurrent yanks/freezes, day 3: rule 4 (full) | PASS | no violation | [] |
| AC-2.19 | after concurrent yanks/freezes, day 4: rule 4 (full) | PASS | no violation | [] |
| AC-2.20 | plan record: upgrades carry deployment_id, ecosystem, package, version | PASS | shape | 201 {"plan":{"day":7,"slots":10,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"3"},{"deployment_id":"d1","ecosystem":"crane","package":"ssl","version":"1.3-1"},{"deployment_id":"d1","ecosystem":"wren","package":"w","version":... |
| AC-2.20 | slot world, slots 0: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":0,"upgrades":[]}} |
| AC-2.20 | slot world, slots 1: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":1,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{"dep |
| AC-2.20 | slot world, slots 2: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":2,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{"dep |
| AC-2.20 | slot world, slots 3: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":3,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{"dep |
| AC-2.20 | slot world, slots 4: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":4,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{"dep |
| AC-2.20 | slot world, slots 5: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":5,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{"dep |
| AC-2.20 | slot world, slots 9: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":9,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{"dep |
| AC-2.20 | slot world, slots 12: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":12,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{"de |
| AC-2.20 | slot world, slots 1000: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{" |
| AC-2.20 | slot world with 2.0.1, slots 1: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":1,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"2.1"},{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"2.1"},{"dep |
| AC-2.20 | after yank of 2.0 (3.0 left): plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":1,"slots":5,"upgrades":[{"deployment_id":"d1","ecosystem":"crane","package":"libz","version":"3.0"},{"deployment_id":"d2","ecosystem":"crane","package":"libz","version":"3.0"}]}} |
| AC-2.20 | after yank of 2.0 and 3.0: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":2,"slots":5,"upgrades":[]}} |
| AC-2.20 | new release 3.1 after yanks: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":4,"slots":5,"upgrades":[{"deployment_id":"d1","ecosystem":"crane","package":"libz","version":"3.1"},{"deployment_id":"d2","ecosystem":"crane","package":"libz","version":"3.1"}]}} |
| AC-2.20 | freeze plan day 10: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":10,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"2.0.0"},{"deployment_id":"d3","ecosystem":"wren","package":"libz","version":"2.0.0"} |
| AC-2.20 | freeze plan day 11: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":11,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"2.0.0"},{"deployment_id":"d2","ecosystem":"wren","package":"libz","version":"2.0.0"} |
| AC-2.20 | freeze plan day 12: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":12,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"wren","package":"libz","version":"2.0.0"},{"deployment_id":"d4","ecosystem":"wren","package":"libz","version":"2.0.0"} |
| AC-2.20 | freeze plan day 13: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":13,"slots":1000,"upgrades":[]}} |
| AC-2.20 | freeze plan day 14: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":14,"slots":1000,"upgrades":[]}} |
| AC-2.20 | freeze plan day 15: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":15,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"wren","package":"libz","version":"2.0.0"}]}} |
| AC-2.20 | freeze plan day 16: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":16,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"wren","package":"libz","version":"2.0.0"},{"deployment_id":"d3","ecosystem":"wren","package":"libz","version":"2.0.0"} |
| AC-2.20 | freeze plan day 17: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":17,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"2.0.0"},{"deployment_id":"d2","ecosystem":"wren","package":"libz","version":"2.0.0"} |
| AC-2.20 | freeze plan day 19: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":19,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"2.0.0"},{"deployment_id":"d2","ecosystem":"wren","package":"libz","version":"2.0.0"} |
| AC-2.20 | freeze plan day 20: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":20,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"2.0.0"},{"deployment_id":"d2","ecosystem":"wren","package":"libz","version":"2.0.0"} |
| AC-2.20 | day 26 (d4 window 5, frozen): plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":26,"slots":10,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"2.0.0"},{"deployment_id":"d2","ecosystem":"wren","package":"libz","version":"2.0.0"},{ |
| AC-2.20 | first plan after stage-1 import: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":43,"slots":1000,"upgrades":[{"deployment_id":"d3","ecosystem":"heron","package":"libz","version":"2.0"},{"deployment_id":"d3","ecosystem":"plain","package":"ssl","version":"1.5.0"}] |
| AC-2.20 | after stage-2 round trip: plan day 5: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":5,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"123456789!123456789.123456789.123456789.123456789.1.post12345678"},{"deployment_id": |
| AC-2.20 | after stage-2 round trip: plan day 6: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":6,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"123456789!123456789.123456789.123456789.123456789.1.post12345678"},{"deployment_id": |
| AC-2.20 | after stage-2 round trip: plan day 7: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":7,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"123456789!123456789.123456789.123456789.123456789.1.post12345678"},{"deployment_id": |
| AC-2.20 | after SIGKILL: plan day 5: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":5,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"123456789!123456789.123456789.123456789.123456789.1.post12345678"},{"deployment_id": |
| AC-2.20 | after SIGKILL: plan day 6: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":6,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"123456789!123456789.123456789.123456789.123456789.1.post12345678"},{"deployment_id": |
| AC-2.20 | after SIGKILL: plan day 7: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":7,"slots":1000,"upgrades":[{"deployment_id":"d2","ecosystem":"heron","package":"libz","version":"123456789!123456789.123456789.123456789.123456789.1.post12345678"},{"deployment_id": |
| AC-2.20 | after concurrent yanks/freezes, day 3: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":3,"slots":1000,"upgrades":[{"deployment_id":"d00","ecosystem":"crane","package":"libz","version":"9"},{"deployment_id":"d52","ecosystem":"crane","package":"libz","version":"9"},{"de |
| AC-2.20 | after concurrent yanks/freezes, day 4: plan record shape | PASS | day, slots, upgrades | 201 {"plan":{"day":4,"slots":1000,"upgrades":[{"deployment_id":"d00","ecosystem":"crane","package":"libz","version":"9"},{"deployment_id":"d01","ecosystem":"crane","package":"libz","version":"9"},{"de |
| AC-2.21 | yank '2.1.0.0' of heron libz released as '2.1' -> 200 names '2.1' | PASS | 2.1 | 200 {"yank":{"ecosystem":"heron","package":"libz","version":"2.1","day":6}} |
| AC-2.21 | POST /yanks as ops -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-2.21 | POST /yanks as scanner -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-2.21 | POST /yanks as t1 -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-2.21 | POST /yanks without token -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-2.21 | POST /yanks without Idempotency-Key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-2.21 | POST /yanks with a 201-char key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-2.21 | yank body missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-2.21 | yank body missing version -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.version is required"}} |
| AC-2.21 | yank body missing package -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.package is required"}} |
| AC-2.21 | yank body extra field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field note"}} |
| AC-2.21 | yank body day -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be between 0 and 9007199254740991"}} |
| AC-2.21 | yank body day 1.5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-2.21 | yank body day true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"day must be an integer"}} |
| AC-2.21 | yank body bad package name -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"package must be a valid package name"}} |
| AC-2.21 | yank body version 2.0 in plain -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"version must be a plain version"}} |
| AC-2.21 | yank of a version never released -> 409 unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"heron libz 2.2 has not been released"}} |
| AC-2.21 | yank '1.0.0' of heron libz released as '1.0' -> 200 | PASS | 200 | 200 {"yank":{"ecosystem":"heron","package":"libz","version":"1.0","day":1}} |
| AC-2.21 | yank of crane libz (never released in crane) -> unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"crane libz 2.0 has not been released"}} |
| AC-2.21 | yank '2.0.0' -> 200 naming the release as released ('2.0') | PASS | 2.0 | 200 {"yank":{"ecosystem":"heron","package":"libz","version":"2.0","day":2}} |
| AC-2.21 | replay same key same body -> same response | PASS | 200 {"yank":{"ecosystem":"heron","package":"libz","version":"2.0","day":2}} | 200 {"yank":{"ecosystem":"heron","package":"libz","version":"2.0","day":2}} |
| AC-2.21 | same key, different body -> 409 idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-2.21 | same key, other path -> 409 idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-2.21 | yank '0!2.0' (same version, new key) -> 409 already_yanked | PASS | 409 already_yanked | 409 {"error":{"code":"already_yanked","message":"this release is already yanked"}} |
| AC-2.21 | yank '2.0' again -> 409 already_yanked | PASS | 409 already_yanked | 409 {"error":{"code":"already_yanked","message":"this release is already yanked"}} |
| AC-2.21 | plain libz 2.0.0 is another package: yank -> 200 | PASS | 200 | 200 {"yank":{"ecosystem":"plain","package":"libz","version":"2.0.0","day":3}} |
| AC-2.21 | stale day before state check (unknown release, day 1) -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 1 is before the latest accepted day 3"}} |
| AC-2.21 | stale day before already_yanked -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 1 is before the latest accepted day 3"}} |
| AC-2.21 | refusal unknown_release | PASS | 409 unknown_release | 409 {"error":{"code":"unknown_release","message":"heron libz 7.0 has not been released"}} |
| AC-2.21 | replay of a stored refusal returns the refusal even after the release exists | PASS | 409 {"error":{"code":"unknown_release","message":"heron libz 7.0 has not been released"}} | 409 {"error":{"code":"unknown_release","message":"heron libz 7.0 has not been released"}} |
| AC-2.22 | no upgrade to the yanked heron libz 2.1 (any spelling) | PASS | none | [{'deployment_id': 'd1', 'ecosystem': 'heron', 'package': 'libz', 'version': '3'}, {'deployment_id': 'd1', 'ecosystem': 'crane', 'package': 'ssl', 'version': '1.3-1'}, {'deployment_id': 'd1', 'ecosystem': 'wren', 'package': 'w', 'version': '1.0.0'}] |
| AC-2.22 | a yank changes no exposure, summary, deployment or advisory | PASS | unchanged | changed |
| AC-2.22 | plan moves to 3.0, never to yanked 2.0 | PASS | no 2.0 | [{'deployment_id': 'd1', 'ecosystem': 'crane', 'package': 'libz', 'version': '3.0'}, {'deployment_id': 'd2', 'ecosystem': 'crane', 'package': 'libz', 'version': '3.0'}] |
| AC-2.22 | nothing left to upgrade to: empty plan | PASS | [] | [] |
| AC-2.22 | a scan may still report a yanked release -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d3","team_id":"t2","criticality":5,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"crane","package":"libz","version":"2.0"}],"last_scan_day":3}} |
| AC-2.22 | exposure from a yanked running version opens as usual (state == model) | PASS | equal |  |
| AC-2.22 | seed 1: 51 random plans / 17 yanks / 14 freezes as the oracle | PASS |  |  |
| AC-2.22 | seed 2: 47 random plans / 18 yanks / 19 freezes as the oracle | PASS |  |  |
| AC-2.22 | seed 3: 42 random plans / 27 yanks / 12 freezes as the oracle | PASS |  |  |
| AC-2.22 | seed 4: 52 random plans / 26 yanks / 13 freezes as the oracle | PASS |  |  |
| AC-2.23 | POST /freezes as feed -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-2.23 | POST /freezes as scanner -> 403 | PASS | 403 forbidden | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-2.23 | no token -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-2.23 | team t2 freezing t1's d1 -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-2.23 | unknown deployment -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-2.23 | missing Idempotency-Key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"Idempotency-Key header must be 1 to 200 characters"}} |
| AC-2.23 | freeze body from < day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"from must be between 10 and 9007199254740991"}} |
| AC-2.23 | freeze body until < from -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be between 12 and 9007199254740991"}} |
| AC-2.23 | freeze body from -1 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"from must be between 0 and 9007199254740991"}} |
| AC-2.23 | freeze body until 15.0 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be an integer"}} |
| AC-2.23 | freeze body from '12' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"from must be an integer"}} |
| AC-2.23 | freeze body until null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be an integer"}} |
| AC-2.23 | freeze body from true -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"from must be an integer"}} |
| AC-2.23 | freeze body missing until -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.until is required"}} |
| AC-2.23 | freeze body missing from -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.from is required"}} |
| AC-2.23 | freeze body missing day -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.day is required"}} |
| AC-2.23 | freeze body missing deployment_id -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body.deployment_id is required"}} |
| AC-2.23 | freeze body extra field -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"body has unknown field reason"}} |
| AC-2.23 | freeze body deployment_id 5 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment_id must be a valid id"}} |
| AC-2.23 | freeze body bad deployment_id -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"deployment_id must be a valid id"}} |
| AC-2.23 | 422 body before 404 unknown deployment | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"until must be between 1 and 9007199254740991"}} |
| AC-2.23 | team t1 freezes own d1 -> 201 record | PASS | 201 | 201 {"freeze":{"deployment_id":"d1","from":12,"until":15,"day":10}} |
| AC-2.23 | from == day and until == from -> 201 | PASS | 201 | 201 {"freeze":{"deployment_id":"d2","from":10,"until":10,"day":10}} |
| AC-2.23 | ops freezes t2's d3 -> 201 | PASS | 201 | 201 {"freeze":{"deployment_id":"d3","from":20,"until":20,"day":10}} |
| AC-2.23 | replay same key -> same 201 | PASS | 201 {"freeze":{"deployment_id":"d1","from":12,"until":15,"day":10}} | 201 {"freeze":{"deployment_id":"d1","from":12,"until":15,"day":10}} |
| AC-2.23 | same key other body -> idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-2.23 | same key used by team t2 (keys scoped per team) -> its own 201 | PASS | 201 | 201 {"freeze":{"deployment_id":"d3","from":12,"until":15,"day":10}} |
| AC-2.23 | stale day -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-2.23 | stale day before unknown deployment (A12) -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-2.23 | stale day before another team's deployment (A12) -> 409 stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-2.23 | day-10 freeze repeated on day 26: replay recognised before stale_time | PASS | 201 {"freeze":{"deployment_id":"d1","from":12,"until":15,"day":10}} | 201 {"freeze":{"deployment_id":"d1","from":12,"until":15,"day":10}} |
| AC-2.24 | day 10: upgrades exactly on in-window, not frozen deployments | PASS | ['d1', 'd3'] | ['d1', 'd3'] |
| AC-2.24 | day 11: upgrades exactly on in-window, not frozen deployments | PASS | ['d1', 'd2', 'd3'] | ['d1', 'd2', 'd3'] |
| AC-2.24 | day 12: upgrades exactly on in-window, not frozen deployments | PASS | ['d2', 'd4'] | ['d2', 'd4'] |
| AC-2.24 | day 13: upgrades exactly on in-window, not frozen deployments | PASS | [] | [] |
| AC-2.24 | day 14: upgrades exactly on in-window, not frozen deployments | PASS | [] | [] |
| AC-2.24 | day 15: upgrades exactly on in-window, not frozen deployments | PASS | ['d2'] | ['d2'] |
| AC-2.24 | day 16: upgrades exactly on in-window, not frozen deployments | PASS | ['d2', 'd3'] | ['d2', 'd3'] |
| AC-2.24 | day 17: upgrades exactly on in-window, not frozen deployments | PASS | ['d1', 'd2', 'd3'] | ['d1', 'd2', 'd3'] |
| AC-2.24 | day 19: upgrades exactly on in-window, not frozen deployments | PASS | ['d1', 'd2', 'd3', 'd4'] | ['d1', 'd2', 'd3', 'd4'] |
| AC-2.24 | day 20: upgrades exactly on in-window, not frozen deployments | PASS | ['d1', 'd2'] | ['d1', 'd2'] |
| AC-2.24 | freeze d4 for day 26 posted on day 21 | PASS | 201 | 201 {"freeze":{"deployment_id":"d4","from":26,"until":26,"day":21}} |
| AC-2.24 | d4 frozen on day 26 despite its window | PASS | no d4 | [{'deployment_id': 'd1', 'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}, {'deployment_id': 'd2', 'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}, {'deployment_id': 'd3', 'ecosystem': 'wren', 'package': 'libz', 'version': '2.0.0'}] |
| AC-2.24 | seed 1: 51 random plans / 17 yanks / 14 freezes as the oracle | PASS |  |  |
| AC-2.24 | seed 2: 47 random plans / 18 yanks / 19 freezes as the oracle | PASS |  |  |
| AC-2.24 | seed 3: 42 random plans / 27 yanks / 12 freezes as the oracle | PASS |  |  |
| AC-2.24 | seed 4: 52 random plans / 26 yanks / 13 freezes as the oracle | PASS |  |  |
| AC-2.25 | stage-2 imports the stage-1 export -> 204 | PASS | 204 | 204  |
| AC-2.25 | import within 10 s | PASS | < 10 s | 14 ms |
| AC-2.25 | tokens of the state before import -> 401 | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-2.25 | exposures, summary, deployments, advisories == stage-1 service (ecosystem aside) | PASS | equal | [] |
| AC-2.25 | imported records carry ecosystem plain | PASS | plain | [{'deployment_id': 'd2', 'advisory_id': 'A1', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.1.0', 'opened_day': 2, 'fix_by': 9, 'exploited': True, 'overdue': True}, {'deployment_id': 'd3', 'advisory_id': 'A2', 'ecosystem': 'plain', 'package': 'ssl', '... |
| AC-2.25 | 27 repeats of stage-1 requests: same status, byte-equal body | PASS | all equal | [] |
| AC-2.25 | repeat with JSON-equal body (other key order, spacing) -> stage-1 bytes | PASS | 201 {"release":{"package":"libz","version":"1.0.0","day":0}} | 201 {"release":{"package":"libz","version":"1.0.0","day":0}} |
| AC-2.25 | imported key with a different body -> idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-2.25 | replaced t1 token still unknown | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-2.25 | ever-held token still taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-2.25 | day below the imported highest day -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 41 is before the latest accepted day 42"}} |
| AC-2.25 | imported release is plain: same version again -> already_released | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-2.25 | imported plan day 42 -> already_planned | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-2.25 | new plain release answers with ecosystem | PASS | ecosystem plain | 201 {"release":{"ecosystem":"plain","package":"libz","version":"3.1.0","day":42,"requires":[]}} |
| AC-2.25 | after import, stage-2 requests: state == model (stage-1 state + stage-2 changes) | PASS | equal |  |
| AC-2.25 | stage-1 repeat still byte-equal after a stage-2 round trip | PASS | 201 {"release":{"package":"libz","version":"1.0.0","day":0}} | 201 {"release":{"package":"libz","version":"1.0.0","day":0}} |
| AC-2.26 | stage-1 document int leaf ['version'] edited -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-2.26 | stage-1 document str leaf ['format'] edited -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-2.26 | stage-1 document last int leaf ['entries', 27, 'b', 'slots'] edited -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-2.26 | stage-1 document extra top-level key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-2.26 | stage-1 document first top-level key removed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-2.26 | stage-1 document malformed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-2.26 | stage-1 document empty object -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-2.26 | stage-1 document list -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-2.26 | stage-1 document null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-2.26 | stage-1 document foreign doc -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-2.26 | refused stage-1 documents changed nothing | PASS | unchanged | changed |
| AC-2.26 | stage-2 export of imported stage-1 state re-imports -> 204, same state | PASS | 204 equal | 204  |
| AC-2.26 | stage-2 document int leaf ['version'] edited -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-2.26 | stage-2 document str leaf ['format'] edited -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-2.26 | stage-2 document last int leaf ['entries', 22, 'b', 'slots'] edited -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-2.26 | stage-2 document extra top-level key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-2.26 | stage-2 document first top-level key removed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-2.26 | stage-2 document malformed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-2.26 | stage-2 document empty object -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-2.26 | stage-2 document list -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-2.26 | stage-2 document null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-2.26 | stage-2 document foreign doc -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-2.26 | refused documents changed nothing | PASS | unchanged | changed |
| AC-2.26 | stage-2 round trip -> 204 | PASS | 204 | 204  |
| AC-2.26 | round trip: exposures, summary, deployments (version texts), advisories equal | PASS | equal | differs |
| AC-2.26 | after stage-2 round trip: yank/freeze/plan repeats (incl. team key after token change) byte-equal | PASS | equal | [] |
| AC-2.26 | after stage-2 round trip: yanked release still yanked | PASS | 409 already_yanked | 409 {"error":{"code":"already_yanked","message":"this release is already yanked"}} |
| AC-2.26 | after stage-2 round trip: freezes still hold on day 5 | PASS | no frozen deployment planned | [{'deployment_id': 'd2', 'ecosystem': 'heron', 'package': 'libz', 'version': '123456789!123456789.123456789.123456789.123456789.1.post12345678'}, {'deployment_id': 'd3', 'ecosystem': 'wren', 'package': 'w', 'version': '1.0.0'}, {'deployment_id': 'd3', 'ecosyst... |
| AC-2.26 | after stage-2 round trip: freezes still hold on day 6 | PASS | no frozen deployment planned | [{'deployment_id': 'd2', 'ecosystem': 'heron', 'package': 'libz', 'version': '123456789!123456789.123456789.123456789.123456789.1.post12345678'}, {'deployment_id': 'd2', 'ecosystem': 'crane', 'package': 'libz', 'version': '1.10+dfsg.1'}] |
| AC-2.26 | after stage-2 round trip: freezes still hold on day 7 | PASS | no frozen deployment planned | [{'deployment_id': 'd2', 'ecosystem': 'heron', 'package': 'libz', 'version': '123456789!123456789.123456789.123456789.123456789.1.post12345678'}, {'deployment_id': 'd3', 'ecosystem': 'wren', 'package': 'w', 'version': '1.0.0'}, {'deployment_id': 'd3', 'ecosyst... |
| AC-2.26 | after round trip and more requests: state == model | PASS | equal |  |
| AC-2.37 | team freeze key replays after the team's token change | PASS | 201 | 201 {"freeze":{"deployment_id":"d1","from":5,"until":9,"day":3}} |
| AC-2.37 | healthy after SIGKILL within 60 s | PASS | <= 60 s | 1.029440799029544 |
| AC-2.37 | after SIGKILL: exposures, summary, deployments (version texts), advisories unchanged | PASS | equal | differs |
| AC-2.37 | deployment version texts as scanned | PASS | equal |  |
| AC-2.37 | after SIGKILL: yank/freeze/plan repeats (incl. team key after token change) byte-equal | PASS | equal | [] |
| AC-2.37 | after SIGKILL: yanked release still yanked | PASS | 409 already_yanked | 409 {"error":{"code":"already_yanked","message":"this release is already yanked"}} |
| AC-2.37 | after SIGKILL: freezes still hold on day 5 | PASS | no frozen deployment planned | [{'deployment_id': 'd2', 'ecosystem': 'heron', 'package': 'libz', 'version': '123456789!123456789.123456789.123456789.123456789.1.post12345678'}, {'deployment_id': 'd3', 'ecosystem': 'wren', 'package': 'w', 'version': '1.0.0'}, {'deployment_id': 'd3', 'ecosyst... |
| AC-2.37 | after SIGKILL: freezes still hold on day 6 | PASS | no frozen deployment planned | [{'deployment_id': 'd2', 'ecosystem': 'heron', 'package': 'libz', 'version': '123456789!123456789.123456789.123456789.123456789.1.post12345678'}, {'deployment_id': 'd2', 'ecosystem': 'crane', 'package': 'libz', 'version': '1.10+dfsg.1'}] |
| AC-2.37 | after SIGKILL: freezes still hold on day 7 | PASS | no frozen deployment planned | [{'deployment_id': 'd2', 'ecosystem': 'heron', 'package': 'libz', 'version': '123456789!123456789.123456789.123456789.123456789.1.post12345678'}, {'deployment_id': 'd3', 'ecosystem': 'wren', 'package': 'w', 'version': '1.0.0'}, {'deployment_id': 'd3', 'ecosyst... |
| AC-2.37 | kill right after /yanks 2xx #0: repeat returns it | PASS | 200 {"yank":{"ecosystem":"plain","package":"libz","version":"2.0.0","day":7}} | 200 {"yank":{"ecosystem":"plain","package":"libz","version":"2.0.0","day":7}} |
| AC-2.37 | kill right after /freezes 2xx #1: repeat returns it | PASS | 201 {"freeze":{"deployment_id":"d2","from":8,"until":8,"day":7}} | 201 {"freeze":{"deployment_id":"d2","from":8,"until":8,"day":7}} |
| AC-2.37 | kill right after /freezes 2xx #2: repeat returns it | PASS | 201 {"freeze":{"deployment_id":"d2","from":8,"until":8,"day":7}} | 201 {"freeze":{"deployment_id":"d2","from":8,"until":8,"day":7}} |
| AC-2.37 | after all kills: state == model | PASS | equal |  |
| AC-2.38 | 50 concurrent yanks with one key: one effect, every request gets the first (200) response | PASS | 1 distinct 200 | [(200, '{"yank":{"ecosystem":"crane","package":"libz","version":"1.0","day":1}}')] |
| AC-2.38 | 50 concurrent yanks of one release, different keys: exactly one 200, 49 already_yanked | PASS | 1 + 49 | [(200, None), (409, 'already_yanked'), (409, 'already_yanked'), (409, 'already_yanked'), (409, 'already_yanked')] |
| AC-2.38 | 50 concurrent yanks of different releases -> all 200 | PASS | 200 x50 | [200] |
| AC-2.38 | 50 concurrent freezes with one team key: identical 201 | PASS | 1 distinct 201 | [(201, '{"freeze":{"deployment_id":"d01","from":3,"until":3,"day":1}}')] |
| AC-2.38 | 50 concurrent freezes by teams and ops -> all 201 | PASS | 201 x50 | [] |
| AC-2.38 | 50 mixed requests in flight -> all 2xx | PASS | 2xx | [] |
| AC-2.38 | day 3: no frozen deployment, no yanked version in the plan | PASS | none | [{'deployment_id': 'd00', 'ecosystem': 'crane', 'package': 'libz', 'version': '9'}, {'deployment_id': 'd52', 'ecosystem': 'crane', 'package': 'libz', 'version': '9'}, {'deployment_id': 'd53', 'ecosystem': 'crane', 'package': 'libz', 'version': '9'}] |
| AC-2.38 | day 4: no frozen deployment, no yanked version in the plan | PASS | none | [{'deployment_id': 'd00', 'ecosystem': 'crane', 'package': 'libz', 'version': '9'}, {'deployment_id': 'd01', 'ecosystem': 'crane', 'package': 'libz', 'version': '9'}, {'deployment_id': 'd02', 'ecosystem': 'crane', 'package': 'libz', 'version': '9'}] |
| AC-2.38 | state after concurrency == model | PASS | equal |  |

## Latency (ms) per endpoint

| endpoint | n | median | p95 | max |
|---|---|---|---|---|
| GET /_test/export | 2 | 2.1 | 2.1 | 2.1 |
| GET /advisories/{id} | 32 | 1.1 | 2.5 | 3.9 |
| GET /deployments/{id} | 426 | 1.2 | 3.0 | 26.7 |
| GET /exposures | 956 | 1.3 | 3.4 | 27.9 |
| GET /health | 5 | 23.8 | 45.6 | 45.6 |
| GET /summary | 275 | 1.2 | 5.1 | 23.9 |
| POST /_test/import | 23 | 1.2 | 13.0 | 13.5 |
| POST /_test/reset | 32 | 10.0 | 17.6 | 17.7 |
| POST /advisories | 1272 | 2.3 | 6.6 | 15.0 |
| POST /advisories/{id}/exploited | 74 | 5.4 | 9.7 | 15.3 |
| POST /deployments/{id}/changes | 76 | 5.6 | 15.0 | 20.1 |
| POST /deployments/{id}/scans | 824 | 5.6 | 14.7 | 28.8 |
| POST /freezes | 219 | 7.8 | 25.9 | 30.9 |
| POST /plans | 251 | 5.8 | 9.4 | 20.1 |
| POST /releases | 945 | 5.4 | 6.7 | 24.8 |
| POST /tokens | 4 | 5.4 | 5.9 | 5.9 |
| POST /yanks | 400 | 5.6 | 26.7 | 36.7 |
