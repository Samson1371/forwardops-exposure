# s3_ac.py results

base http://127.0.0.1:18080  container vs3  start http://127.0.0.1:18081  s2 http://127.0.0.1:18082  s1 http://127.0.0.1:18083  rows {'PASS': 499, 'FAIL': 0, 'NOTE': 0}

## Verdict per AC

| AC | Result |
|---|---|
| AC-3.1 | PASS |
| AC-3.2 | PASS |
| AC-3.3 | PASS |
| AC-3.4 | PASS |
| AC-3.5 | PASS |
| AC-3.6 | PASS |
| AC-3.7 | PASS |
| AC-3.8 | PASS |
| AC-3.9 | PASS |
| AC-3.10 | PASS |
| AC-3.11 | PASS |
| AC-3.12 | PASS |
| AC-3.13 | PASS |
| AC-3.14 | PASS |
| AC-3.15 | PASS |
| AC-3.17 | PASS |
| AC-3.18 | PASS |

## Failures and notes

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|

## All checks

| AC | Check | Result | Expected | Got |
|---|---|---|---|---|
| AC-3.1 | valid requires: requires absent -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.0.0","day":1,"requires":[]}} |
| AC-3.1 | valid requires: requires [] -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.1.0","day":1,"requires":[]}} |
| AC-3.1 | valid requires: one entry, both bounds null -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.2.0","day":1,"requires":[{"package":"libz","range":{"introduced":null,"fixed":null}}]}} |
| AC-3.1 | valid requires: introduced only -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.3.0","day":1,"requires":[{"package":"libz","range":{"introduced":"1.0.0","fixed":null}}]}} |
| AC-3.1 | valid requires: fixed only -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.4.0","day":1,"requires":[{"package":"libz","range":{"introduced":null,"fixed":"2.0.0"}}]}} |
| AC-3.1 | valid requires: both bounds, ordered -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.5.0","day":1,"requires":[{"package":"libz","range":{"introduced":"1.0.0","fixed":"2.0.0"}}]}} |
| AC-3.1 | valid requires: bounds respelled (build metadata), kept as written -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.6.0","day":1,"requires":[{"package":"libz","range":{"introduced":"1.0.0+b.1","fixed":"1.0.1-rc.1"}}]}} |
| AC-3.1 | valid requires: names a package with no release -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.7.0","day":1,"requires":[{"package":"never-released","range":{"introduced":null,"fixed":null}}]}} |
| AC-3.1 | valid requires: 10 entries -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.8.0","day":1,"requires":[{"package":"p0","range":{"introduced":null,"fixed":null}},{"package":"p1","range":{"introduced":null,"fixed":null}},{"package":"p2","range":{"introduced":null,"fixed":null... |
| AC-3.1 | valid requires: entries in given order (z before a) -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.9.0","day":1,"requires":[{"package":"zz","range":{"introduced":null,"fixed":null}},{"package":"aa","range":{"introduced":"0.1.0","fixed":null}},{"package":"mm","range":{"introduced":null,"fixed":"... |
| AC-3.1 | valid requires: name at 64 characters -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.10.0","day":1,"requires":[{"package":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","range":{"introduced":null,"fixed":null}}]}} |
| AC-3.1 | heron range 1.0 < 1.0.post1 -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"heron","package":"happ","version":"1.0","day":1,"requires":[{"package":"hlib","range":{"introduced":"1.0","fixed":"1.0.post1"}}]}} |
| AC-3.1 | invalid requires: requires null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requires must be a list"}} |
| AC-3.1 | after refused (requires null): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.0.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: requires an object -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requires must be a list"}} |
| AC-3.1 | after refused (requires an object): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.1.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: requires a string -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requires must be a list"}} |
| AC-3.1 | after refused (requires a string): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.2.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: 11 entries -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requires must hold 0 to 10 items"}} |
| AC-3.1 | after refused (11 entries): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.3.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: entry a string -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement must be an object"}} |
| AC-3.1 | after refused (entry a string): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.4.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: entry null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement must be an object"}} |
| AC-3.1 | after refused (entry null): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.5.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: entry a list -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement must be an object"}} |
| AC-3.1 | after refused (entry a list): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.6.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: entry missing package -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement.package is required"}} |
| AC-3.1 | after refused (entry missing package): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.7.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: entry missing range -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement.range is required"}} |
| AC-3.1 | after refused (entry missing range): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.8.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: entry with ecosystem key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement has unknown field ecosystem"}} |
| AC-3.1 | after refused (entry with ecosystem key): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.9.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: entry with an unknown key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement has unknown field x"}} |
| AC-3.1 | after refused (entry with an unknown key): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.10.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: package uppercase -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement package must be a valid package name"}} |
| AC-3.1 | after refused (package uppercase): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.11.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: package empty -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement package must be a valid package name"}} |
| AC-3.1 | after refused (package empty): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.12.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: package starting with '-' -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement package must be a valid package name"}} |
| AC-3.1 | after refused (package starting with '-'): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.13.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: package 65 characters -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement package must be a valid package name"}} |
| AC-3.1 | after refused (package 65 characters): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.14.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: package an integer -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement package must be a valid package name"}} |
| AC-3.1 | after refused (package an integer): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.15.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: package null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement package must be a valid package name"}} |
| AC-3.1 | after refused (package null): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.16.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: range null -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range must be an object"}} |
| AC-3.1 | after refused (range null): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.17.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: range a list -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range must be an object"}} |
| AC-3.1 | after refused (range a list): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.18.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: range missing fixed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed is required"}} |
| AC-3.1 | after refused (range missing fixed): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.19.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: range missing introduced -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced is required"}} |
| AC-3.1 | after refused (range missing introduced): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.20.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: range with an unknown key -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range has unknown field x"}} |
| AC-3.1 | after refused (range with an unknown key): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.21.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: introduced not a wren version -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a wren version"}} |
| AC-3.1 | after refused (introduced not a wren version): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.22.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: fixed not a wren version -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.fixed must be a wren version"}} |
| AC-3.1 | after refused (fixed not a wren version): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.23.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: introduced an integer -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a wren version"}} |
| AC-3.1 | after refused (introduced an integer): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.24.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: introduced == fixed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be older than range.fixed"}} |
| AC-3.1 | after refused (introduced == fixed): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.25.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: introduced same version as fixed (build metadata) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be older than range.fixed"}} |
| AC-3.1 | after refused (introduced same version as fixed (build metadata)): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.26.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: introduced newer than fixed -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be older than range.fixed"}} |
| AC-3.1 | after refused (introduced newer than fixed): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.27.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: package equal to the release's own -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"a release cannot require its own package"}} |
| AC-3.1 | after refused (package equal to the release's own): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.28.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: same package twice -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requirement on libz is listed twice"}} |
| AC-3.1 | after refused (same package twice): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.29.0","day":1,"requires":[]}} |
| AC-3.1 | invalid requires: version 65 characters -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a wren version"}} |
| AC-3.1 | after refused (version 65 characters): same release is still new -> 201 | PASS | 201 | 201 {"release":{"ecosystem":"wren","package":"app","version":"2.30.0","day":1,"requires":[]}} |
| AC-3.1 | plain release, range bound 1.0 (not plain) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be a plain version"}} |
| AC-3.1 | crane range 1.0~rc1 .. 1.0~beta (introduced newer) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"range.introduced must be older than range.fixed"}} |
| AC-3.1 | invalid requires on a stale day -> 422 (body before stale_time) | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"requires must be a list"}} |
| AC-3.1 | same version again with other requires -> already_released | PASS | 409 already_released | 409 {"error":{"code":"already_released","message":"this package version is already released"}} |
| AC-3.2 | release record: requires absent | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.0.0', 'day': 1, 'requires': []}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.0.0","day":1,"requires":[]}} |
| AC-3.2 | release record: requires [] | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.1.0', 'day': 1, 'requires': []}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.1.0","day":1,"requires":[]}} |
| AC-3.2 | release record: one entry, both bounds null | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.2.0', 'day': 1, 'requires': [{'package': 'libz', 'range': {'introduced': None, 'fixed': None}}]}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.2.0","day":1,"requires":[{"package":"libz","range":{"introduced":null,"fixed":null}}]}} |
| AC-3.2 | release record: introduced only | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.3.0', 'day': 1, 'requires': [{'package': 'libz', 'range': {'introduced': '1.0.0', 'fixed': None}}]}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.3.0","day":1,"requires":[{"package":"libz","range":{"introduced":"1.0.0","fixed":null}}]}} |
| AC-3.2 | release record: fixed only | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.4.0', 'day': 1, 'requires': [{'package': 'libz', 'range': {'introduced': None, 'fixed': '2.0.0'}}]}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.4.0","day":1,"requires":[{"package":"libz","range":{"introduced":null,"fixed":"2.0.0"}}]}} |
| AC-3.2 | release record: both bounds, ordered | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.5.0', 'day': 1, 'requires': [{'package': 'libz', 'range': {'introduced': '1.0.0', 'fixed': '2.0.0'}}]}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.5.0","day":1,"requires":[{"package":"libz","range":{"introduced":"1.0.0","fixed":"2.0.0"}}]}} |
| AC-3.2 | release record: bounds respelled (build metadata), kept as written | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.6.0', 'day': 1, 'requires': [{'package': 'libz', 'range': {'introduced': '1.0.0+b.1', 'fixed': '1.0.1-rc.1'}}]}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.6.0","day":1,"requires":[{"package":"libz","range":{"introduced":"1.0.0+b.1","fixed":"1.0.1-rc.1"}}]}} |
| AC-3.2 | release record: names a package with no release | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.7.0', 'day': 1, 'requires': [{'package': 'never-released', 'range': {'introduced': None, 'fixed': None}}]}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.7.0","day":1,"requires":[{"package":"never-released","range":{"introduced":null,"fixed":null}}]}} |
| AC-3.2 | release record: 10 entries | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.8.0', 'day': 1, 'requires': [{'package': 'p0', 'range': {'introduced': None, 'fixed': None}}, {'package': 'p1', 'range': {'introduced': None, 'fixed': None}}, {'package': 'p2', 'range': {'introd... | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.8.0","day":1,"requires":[{"package":"p0","range":{"introduced":null,"fixed":null}},{"package":"p1","range":{"introduced":null,"fixed":null}},{"package":"p2","range":{"introduced":null,"fixed":null... |
| AC-3.2 | repeat of a release with requires: same status, byte-equal body | PASS | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.8.0","day":1,"requires":[{"package":"p0","range":{"intro | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.8.0","day":1,"requires":[{"package":"p0","range":{"intro |
| AC-3.2 | same key, different requires -> idempotency_key_reuse | PASS | 409 idempotency_key_reuse | 409 {"error":{"code":"idempotency_key_reuse","message":"this key was used for a different request"}} |
| AC-3.2 | release record: entries in given order (z before a) | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.9.0', 'day': 1, 'requires': [{'package': 'zz', 'range': {'introduced': None, 'fixed': None}}, {'package': 'aa', 'range': {'introduced': '0.1.0', 'fixed': None}}, {'package': 'mm', 'range': {'int... | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.9.0","day":1,"requires":[{"package":"zz","range":{"introduced":null,"fixed":null}},{"package":"aa","range":{"introduced":"0.1.0","fixed":null}},{"package":"mm","range":{"introduced":null,"fixed":"... |
| AC-3.2 | release record: name at 64 characters | PASS | {'release': {'ecosystem': 'wren', 'package': 'app', 'version': '1.10.0', 'day': 1, 'requires': [{'package': 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'range': {'introduced': None, 'fixed': None}}]}} | 201 {"release":{"ecosystem":"wren","package":"app","version":"1.10.0","day":1,"requires":[{"package":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","range":{"introduced":null,"fixed":null}}]}} |
| AC-3.2 | plain release with requires (ecosystem omitted) | PASS | 201 record | 201 {"release":{"ecosystem":"plain","package":"papp","version":"1.0.0","day":1,"requires":[{"package":"plib","range":{"introduced":"1.0.0","fixed":"1.10.0"}}]}} |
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
| AC-3.5 | spec example, wren, slots 3: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, wren, slots 1000: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, wren, slots 2: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, wren, slots 1: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, wren, slots 0: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, plain, slots 3: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, plain, slots 2: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, worker 2.0.0 yanked, slots 3: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example + worker 2.1.0, slots 3: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, day outside windows: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example, frozen: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example x2 deployments (wren, shared slots), slots 4: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example x2 (plain), slots 3: one deployment: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits): rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | only libz 2.5.0 closes, app must move: 1 slot -> nothing: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | libz 1.5 requires zlib (not run): oldest allowed closer 1.6: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | cycle a <-> b must move together, 2 slots: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | AC-3.7 first plan: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.5 | plan after history: rule 3 incl. requirements | PASS | no violation | [] |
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
| AC-3.5 | first plan after stage-2 import: rule 3 incl. requirements | PASS | no violation | [] |
| AC-3.6 | spec example, wren, slots 3: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, wren, slots 3: plan == [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] |
| AC-3.6 | spec example, wren, slots 1000: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, wren, slots 1000: plan == [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0')] |
| AC-3.6 | spec example, wren, slots 2: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, wren, slots 2: plan == [] | PASS | [] | [] |
| AC-3.6 | spec example, wren, slots 1: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, wren, slots 1: plan == [] | PASS | [] | [] |
| AC-3.6 | spec example, wren, slots 0: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, wren, slots 0: plan == [] | PASS | [] | [] |
| AC-3.6 | spec example, plain, slots 3: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, plain, slots 3: plan == [('d1', 'plain', 'api', '2.0.0'), ('d1', 'plain', 'libz', '1.1.0'), ('d1', 'plain', 'worker', '2.0.0')] | PASS | [('d1', 'plain', 'api', '2.0.0'), ('d1', 'plain', 'libz', '1.1.0'), ('d1', 'plain', 'worker', '2.0.0')] | [('d1', 'plain', 'api', '2.0.0'), ('d1', 'plain', 'libz', '1.1.0'), ('d1', 'plain', 'worker', '2.0.0')] |
| AC-3.6 | spec example, plain, slots 2: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, plain, slots 2: plan == [] | PASS | [] | [] |
| AC-3.6 | spec example, worker 2.0.0 yanked, slots 3: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, worker 2.0.0 yanked, slots 3: plan == [] | PASS | [] | [] |
| AC-3.6 | spec example + worker 2.1.0, slots 3: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example + worker 2.1.0, slots 3: plan == [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.1.0')] | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.1.0')] | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.1.0')] |
| AC-3.6 | spec example, day outside windows: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, day outside windows: plan == [] | PASS | [] | [] |
| AC-3.6 | spec example, frozen: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example, frozen: plan == [] | PASS | [] | [] |
| AC-3.6 | spec example x2 deployments (wren, shared slots), slots 4: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example x2 deployments (wren, shared slots), slots 4: plan == [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0'), ('d2', 'wren', 'api', '2.0.0'), ('d2', 'wren', 'libz', '1.1.0'), ('d2', 'wren', 'worker', '2... | PASS | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0'), ('d2', 'wren', 'api', '2.0.0'), ('d2', 'wren', 'libz', '1.1.0'), ('d2', 'wren', 'worker', '2.0.0')] | [('d1', 'wren', 'api', '2.0.0'), ('d1', 'wren', 'libz', '1.1.0'), ('d1', 'wren', 'worker', '2.0.0'), ('d2', 'wren', 'api', '2.0.0'), ('d2', 'wren', 'libz', '1.1.0'), ('d2', 'wren', 'worker', '2.0.0')] |
| AC-3.6 | spec example x2 (plain), slots 3: one deployment: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits): rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: plan == [('d1', 'plain', 'libz', '1.5.0')] | PASS | [('d1', 'plain', 'libz', '1.5.0')] | [('d1', 'plain', 'libz', '1.5.0')] |
| AC-3.6 | only libz 2.5.0 closes, app must move: 1 slot -> nothing: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | only libz 2.5.0 closes, app must move: 1 slot -> nothing: plan == [] | PASS | [] | [] |
| AC-3.6 | only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: plan == [('d1', 'plain', 'app', '2.0.0'), ('d1', 'plain', 'libz', '2.5.0')] | PASS | [('d1', 'plain', 'app', '2.0.0'), ('d1', 'plain', 'libz', '2.5.0')] | [('d1', 'plain', 'app', '2.0.0'), ('d1', 'plain', 'libz', '2.5.0')] |
| AC-3.6 | libz 1.5 requires zlib (not run): oldest allowed closer 1.6: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | libz 1.5 requires zlib (not run): oldest allowed closer 1.6: plan == [('d1', 'heron', 'libz', '1.6')] | PASS | [('d1', 'heron', 'libz', '1.6')] | [('d1', 'heron', 'libz', '1.6')] |
| AC-3.6 | cycle a <-> b must move together, 2 slots: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | cycle a <-> b must move together, 2 slots: plan == [('d1', 'crane', 'a', '2'), ('d1', 'crane', 'b', '2')] | PASS | [('d1', 'crane', 'a', '2'), ('d1', 'crane', 'b', '2')] | [('d1', 'crane', 'a', '2'), ('d1', 'crane', 'b', '2')] |
| AC-3.6 | broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: plan == [('d1', 'plain', 'other', '1.2.0')] | PASS | [('d1', 'plain', 'other', '1.2.0')] | [('d1', 'plain', 'other', '1.2.0')] |
| AC-3.6 | AC-3.7 first plan: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.6 | plan after history: rule 4 (replaced) | PASS | no violation | [] |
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
| AC-3.6 | first plan after stage-2 import: rule 4 (replaced) | PASS | no violation | [] |
| AC-3.7 | spec example, wren, slots 3: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{"de |
| AC-3.7 | spec example, wren, slots 1000: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{ |
| AC-3.7 | spec example, wren, slots 2: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":2,"upgrades":[]}} |
| AC-3.7 | spec example, wren, slots 1: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1,"upgrades":[]}} |
| AC-3.7 | spec example, wren, slots 0: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":0,"upgrades":[]}} |
| AC-3.7 | spec example, plain, slots 3: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"plain","package":"api","version":"2.0.0"},{" |
| AC-3.7 | spec example, plain, slots 2: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":2,"upgrades":[]}} |
| AC-3.7 | spec example, worker 2.0.0 yanked, slots 3: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[]}} |
| AC-3.7 | spec example + worker 2.1.0, slots 3: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":4,"slots":3,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{"de |
| AC-3.7 | spec example, day outside windows: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1000,"upgrades":[]}} |
| AC-3.7 | spec example, frozen: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1000,"upgrades":[]}} |
| AC-3.7 | spec example x2 deployments (wren, shared slots), slots 4: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":4,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{"de |
| AC-3.7 | spec example x2 (plain), slots 3: one deployment: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[{"deployment_id":"d2","ecosystem":"plain","package":"libz","version":"1.1.0"},{"deployment_id":"d2","ecosystem":"plain","package":"api","version":"2.0.0"},{" |
| AC-3.7 | spec example x2 (plain), slots 5: one deployment (2 slots left, no set fits): plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":5,"upgrades":[{"deployment_id":"d2","ecosystem":"plain","package":"libz","version":"1.1.0"},{"deployment_id":"d2","ecosystem":"plain","package":"api","version":"2.0.0"},{" |
| AC-3.7 | requirement on libz from app [1.0.0, 2.0.0): libz -> 1.5.0 only: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"1.5.0"}]}} |
| AC-3.7 | only libz 2.5.0 closes, app must move: 1 slot -> nothing: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":1,"upgrades":[]}} |
| AC-3.7 | only libz 2.5.0 closes: 2 slots -> {libz 2.5.0, app 2.0.0}: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":2,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"libz","version":"2.5.0"},{"deployment_id":"d1","ecosystem":"plain","package":"app","version":"2.0.0"}]}} |
| AC-3.7 | libz 1.5 requires zlib (not run): oldest allowed closer 1.6: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":5,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"1.6"}]}} |
| AC-3.7 | cycle a <-> b must move together, 2 slots: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":2,"upgrades":[{"deployment_id":"d1","ecosystem":"crane","package":"a","version":"2"},{"deployment_id":"d1","ecosystem":"crane","package":"b","version":"2"}]}} |
| AC-3.7 | broken app->libz untouched: other -> 1.2.0 allowed, libz -> 1.2.0 not: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":5,"upgrades":[{"deployment_id":"d1","ecosystem":"plain","package":"other","version":"1.2.0"}]}} |
| AC-3.7 | AC-3.7 first plan: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":3,"slots":3,"upgrades":[{"deployment_id":"d1","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d1","ecosystem":"wren","package":"api","version":"2.0.0"},{"de |
| AC-3.7 | second plan the same day -> already_planned | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-3.7 | plan after history: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":23,"slots":5,"upgrades":[]}} |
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
| AC-3.7 | first plan after stage-2 import: plan record shape | PASS | {day, slots, upgrades[{deployment_id, ecosystem, package, version}]} | 201 {"plan":{"day":11,"slots":1000,"upgrades":[{"deployment_id":"d1","ecosystem":"heron","package":"libz","version":"123456789!123456789.123456789.123456789.123456789.1.post12345678"},{"deployment_id" |
| AC-3.8 | /exposures?as_of='' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='x' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='x' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='x' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='x' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='x' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='-1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='-1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='-1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='-1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='-1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='1.5' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='1.5' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='1.5' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='1.5' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='1.5' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='1e1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='1e1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='1e1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='1e1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='1e1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of=' 1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of=' 1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of=' 1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of=' 1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of=' 1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='+1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='+1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='+1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='+1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='+1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='0x1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='0x1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='0x1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='0x1' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='0x1' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='21' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='21' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='21' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='21' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='21' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='99999999999999999999' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='99999999999999999999' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='99999999999999999999' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='99999999999999999999' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='99999999999999999999' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='null' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of='null' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /summary?as_of='null' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='null' (ops) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /deployments/d1?as_of='null' (t1) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | /exposures?as_of=0 -> 200 | PASS | 200 | 200 {"exposures":[],"has_more":false} |
| AC-3.8 | /summary?as_of=0 -> 200 | PASS | 200 | 200 {"day":0,"open_exposures":0,"overdue":0,"exploited_open":0,"risk":0} |
| AC-3.8 | /deployments/d1?as_of=0 -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[],"last_scan_day":null}} |
| AC-3.8 | /exposures?as_of=20 -> 200 | PASS | 200 | 200 {"exposures":[{"deployment_id":"d1","advisory_id":"A","ecosystem":"plain","package":"libz","version":"1.0.0","via":["app"],"opened_day":7,"fix_by":14,"exploited":true,"overdue":true},{"deployment_id":"d3","advisory_id":"A","ecosystem":"plain","package":"li... |
| AC-3.8 | /summary?as_of=20 -> 200 | PASS | 200 | 200 {"day":20,"open_exposures":3,"overdue":2,"exploited_open":2,"risk":47650} |
| AC-3.8 | /deployments/d1?as_of=20 -> 200 | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":5,"windows":[1],"packages":[{"ecosystem":"plain","package":"app","version":"1.0.0"},{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":7}} |
| AC-3.8 | as_of bad and limit 0 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"limit must be an integer from 1 to 500"}} |
| AC-3.8 | as_of bad with unknown deployment_id -> 422 (A20: query before 404) | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | team t1, as_of bad, t2's deployment_id -> 422 (A20) | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 0 to 20"}} |
| AC-3.8 | as_of good, unknown deployment_id -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-3.8 | /deployments/nope?as_of=x -> 404 (path before query, A20) | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-3.8 | t1 reads t2's /deployments/d3?as_of=x -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-3.8 | team on /summary?as_of=x -> 403 first | PASS | 403 | 403 {"error":{"code":"forbidden","message":"this caller may not make this request"}} |
| AC-3.8 | no token, /summary?as_of=x -> 401 first | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-3.8 | bad token, /exposures?as_of=x -> 401 first | PASS | 401 unauthenticated | 401 {"error":{"code":"unauthenticated","message":"missing or unknown token"}} |
| AC-3.8 | after stage-1 import (A21): /exposures?as_of=0 below the imported highest day 40 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 40 to 40"}} |
| AC-3.8 | after stage-1 import (A21): /exposures?as_of=39 below the imported highest day 40 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 40 to 40"}} |
| AC-3.8 | after stage-1 import (A21): /exposures?as_of=40 (the floor) -> 200, same as no as_of | PASS | 200 {"exposures":[{"deployment_id":"d1","advisory_id":"A1","ecosystem":"plain","package":"libz","version":"1.0.0","via":["libz"],"opened_day":2,"fix_b | 200 {"exposures":[{"deployment_id":"d1","advisory_id":"A1","ecosystem":"plain","package":"libz","version":"1.0.0","via":["libz"],"opened_day":2,"fix_b |
| AC-3.8 | after stage-1 import (A21): /summary?as_of=0 below the imported highest day 40 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 40 to 40"}} |
| AC-3.8 | after stage-1 import (A21): /summary?as_of=39 below the imported highest day 40 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 40 to 40"}} |
| AC-3.8 | after stage-1 import (A21): /summary?as_of=40 (the floor) -> 200, same as no as_of | PASS | 200 {"day":40,"open_exposures":4,"overdue":2,"exploited_open":2,"risk":33610} | 200 {"day":40,"open_exposures":4,"overdue":2,"exploited_open":2,"risk":33610} |
| AC-3.8 | after stage-1 import (A21): /deployments/d1?as_of=0 below the imported highest day 40 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 40 to 40"}} |
| AC-3.8 | after stage-1 import (A21): /deployments/d1?as_of=39 below the imported highest day 40 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 40 to 40"}} |
| AC-3.8 | after stage-1 import (A21): /deployments/d1?as_of=40 (the floor) -> 200, same as no as_of | PASS | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1. | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,3],"packages":[{"ecosystem":"plain","package":"libz","version":"1. |
| AC-3.9 | every day 0..20: exposures (ops, teams, ecosystems), summary, deployments == model as of that day | PASS | equal | [] |
| AC-3.9 | as_of 3: A open on d1 since day 2, not exploited yet | PASS | opened 2, exploited false | {'A': {'deployment_id': 'd1', 'advisory_id': 'A', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'via': ['app'], 'opened_day': 2, 'fix_by': 9, 'exploited': False, 'overdue': False}} |
| AC-3.9 | as_of 4: exploited true (exploited_day 4) | PASS | True | {'A': {'deployment_id': 'd1', 'advisory_id': 'A', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'via': ['app'], 'opened_day': 2, 'fix_by': 9, 'exploited': True, 'overdue': False}} |
| AC-3.9 | as_of 5: closed by the day-5 scan | PASS | absent | {} |
| AC-3.9 | as_of 7: the reopened instance (opened 7, fix_by 14) | PASS | 7/14 | {'A': {'deployment_id': 'd1', 'advisory_id': 'A', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'via': ['app'], 'opened_day': 7, 'fix_by': 14, 'exploited': True, 'overdue': False}} |
| AC-3.9 | as_of 14 not overdue, as_of 15 overdue | PASS | false/true | ({'deployment_id': 'd1', 'advisory_id': 'A', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'via': ['app'], 'opened_day': 7, 'fix_by': 14, 'exploited': True, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'A', 'ecosystem': 'plain', 'pa... |
| AC-3.9 | via as of the day (app requires libz on d1) | PASS | ['app'] | {'A': {'deployment_id': 'd1', 'advisory_id': 'A', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'via': ['app'], 'opened_day': 2, 'fix_by': 9, 'exploited': False, 'overdue': False}} |
| AC-3.9 | as_of 7 paged with limit 1 == model | PASS | equal |  |
| AC-3.9 | as_of 6 with deployment_id and ecosystem filters | PASS | equal | [{'deployment_id': 'd3', 'advisory_id': 'B', 'ecosystem': 'heron', 'package': 'hz', 'version': '1.0', 'via': ['hz'], 'opened_day': 6, 'fix_by': 186, 'exploited': False, 'overdue': False}] |
| AC-3.9 | the day of the later requests and after == model | PASS | equal |  |
| AC-3.9 | seed 1: 250 random ops with requires ({'compare': 26, 'plans': 42, 'asof': 51, 'unexpected': 0, 'skipped_search': 0, 'requires': 28}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.9 | seed 2: 250 random ops with requires ({'compare': 25, 'plans': 27, 'asof': 49, 'unexpected': 0, 'skipped_search': 0, 'requires': 32}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.9 | seed 3: 250 random ops with requires ({'compare': 26, 'plans': 37, 'asof': 52, 'unexpected': 0, 'skipped_search': 0, 'requires': 27}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.9 | seed 4: 250 random ops with requires ({'compare': 24, 'plans': 32, 'asof': 48, 'unexpected': 0, 'skipped_search': 0, 'requires': 27}): state, via, as_of == model; plans legal and full | PASS |  |  |
| AC-3.9 | history world (requires, close, reopen, yank, freeze): every day == model | PASS | equal |  |
| AC-3.10 | every day 0..20 == model as of that day | PASS | equal | [] |
| AC-3.10 | summary as_of 2: day 2, criticality 3 then | PASS | {'day': 2, 'open_exposures': 2, 'overdue': 0, 'exploited_open': 0, 'risk': 475} | 200 {"day":2,"open_exposures":2,"overdue":0,"exploited_open":0,"risk":475} |
| AC-3.10 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.10 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.10 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.10 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.11 | every day 0..20 == model as of that day | PASS | equal | [] |
| AC-3.11 | deployment as_of 0: no scan -> packages [], last_scan_day null | PASS | [] / null | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[],"last_scan_day":null}} |
| AC-3.11 | deployment as_of 4: criticality 5, windows [1], last scan day 1 | PASS | 5/[1]/1 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":5,"windows":[1],"packages":[{"ecosystem":"plain","package":"app","version":"1.0.0"},{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":1}} |
| AC-3.11 | team t1 reads its deployment as of a day | PASS | 200 | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":5,"windows":[1],"packages":[{"ecosystem":"plain","package":"app","version":"1.0.0"},{"ecosystem":"plain","package":"libz","version":"1.0.0"}],"last_scan_day":1}} |
| AC-3.11 | team t2 reads t1's deployment as of a day -> 404 | PASS | 404 not_found | 404 {"error":{"code":"not_found","message":"deployment not found"}} |
| AC-3.11 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.11 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.11 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.11 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.12 | no as_of == as_of 20 (H) | PASS | equal | [] |
| AC-3.12 | without as_of: == stage-2 behaviour (model) plus via | PASS | equal |  |
| AC-3.12 | reads as of days 0..19 unchanged after later requests | PASS | none changed | [] |
| AC-3.12 | seed 1: 42 plans, 51 as_of reads, 43 past days re-read, as the oracle | PASS |  |  |
| AC-3.12 | seed 2: 27 plans, 49 as_of reads, 38 past days re-read, as the oracle | PASS |  |  |
| AC-3.12 | seed 3: 37 plans, 52 as_of reads, 40 past days re-read, as the oracle | PASS |  |  |
| AC-3.12 | seed 4: 32 plans, 48 as_of reads, 42 past days re-read, as the oracle | PASS |  |  |
| AC-3.13 | stage-3 imports the stage-2 export (stage-2-pass) -> 204 | PASS | 204 | 204  |
| AC-3.13 | import within 10 s | PASS | < 10 s | 32 ms |
| AC-3.13 | exposures (via aside), summary, deployments, advisories == stage-2 service | PASS | equal | [] |
| AC-3.13 | imported releases require nothing: every via is the exposure's own package | PASS | via [own name] | [{'deployment_id': 'd1', 'advisory_id': 'AC', 'ecosystem': 'crane', 'package': 'libz', 'version': '1.02-1', 'via': ['libz'], 'opened_day': 2, 'fix_by': 32, 'exploited': False, 'overdue': False}, {'deployment_id': 'd1', 'advisory_id': 'AH', 'ecosystem': 'heron'... |
| AC-3.13 | imported state == model (stage-2 state, no requires) | PASS | equal |  |
| AC-3.13 | 28 repeats of stage-2 requests (incl. refusals): same status, byte-equal body | PASS | all equal | [] |
| AC-3.13 | after stage-2 import: /exposures?as_of=0 below the imported highest day 10 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 10 to 10"}} |
| AC-3.13 | after stage-2 import: /exposures?as_of=9 below the imported highest day 10 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 10 to 10"}} |
| AC-3.13 | after stage-2 import: /exposures?as_of=10 (the floor) -> 200, same as no as_of | PASS | 200 {"exposures":[{"deployment_id":"d1","advisory_id":"AC","ecosystem":"crane","package":"libz","version":"1.02-1","via":["libz"],"opened_day":2,"fix_ | 200 {"exposures":[{"deployment_id":"d1","advisory_id":"AC","ecosystem":"crane","package":"libz","version":"1.02-1","via":["libz"],"opened_day":2,"fix_ |
| AC-3.13 | after stage-2 import: /summary?as_of=0 below the imported highest day 10 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 10 to 10"}} |
| AC-3.13 | after stage-2 import: /summary?as_of=9 below the imported highest day 10 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 10 to 10"}} |
| AC-3.13 | after stage-2 import: /summary?as_of=10 (the floor) -> 200, same as no as_of | PASS | 200 {"day":10,"open_exposures":8,"overdue":2,"exploited_open":0,"risk":2720} | 200 {"day":10,"open_exposures":8,"overdue":2,"exploited_open":0,"risk":2720} |
| AC-3.13 | after stage-2 import: /deployments/d1?as_of=0 below the imported highest day 10 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 10 to 10"}} |
| AC-3.13 | after stage-2 import: /deployments/d1?as_of=9 below the imported highest day 10 -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"as_of must be a day from 10 to 10"}} |
| AC-3.13 | after stage-2 import: /deployments/d1?as_of=10 (the floor) -> 200, same as no as_of | PASS | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"crane","package":"libz","ve | 200 {"deployment":{"deployment_id":"d1","team_id":"t1","criticality":3,"windows":[0,1,2,3,4,5,6],"packages":[{"ecosystem":"crane","package":"libz","ve |
| AC-3.13 | imported plan day 10 -> already_planned | PASS | 409 already_planned | 409 {"error":{"code":"already_planned","message":"this day already has a plan"}} |
| AC-3.13 | day below the imported highest day -> stale_time | PASS | 409 stale_time | 409 {"error":{"code":"stale_time","message":"day 9 is before the latest accepted day 10"}} |
| AC-3.13 | imported yank kept | PASS | 409 already_yanked | 409 {"error":{"code":"already_yanked","message":"this release is already yanked"}} |
| AC-3.13 | ever-held token still taken | PASS | 409 token_taken | 409 {"error":{"code":"token_taken","message":"this token is or was already in use"}} |
| AC-3.13 | after import, stage-3 requests: state, via == model | PASS | equal |  |
| AC-3.13 | as_of 10 (import floor) == model | PASS | equal |  |
| AC-3.13 | stage-2 repeat still byte-equal after a stage-3 round trip | PASS | 201 {"release":{"ecosystem":"heron","package":"libz","version":"1.0","day":0}} | 201 {"release":{"ecosystem":"heron","package":"libz","version":"1.0","day":0}} |
| AC-3.14 | tampered stage-2 document (int leaf ['version'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-3.14 | tampered stage-2 document (str leaf ['format'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-3.14 | tampered stage-2 document (last int leaf ['entries', 28, 'b', 'slots'] edited) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document was not produced by this service"}} |
| AC-3.14 | tampered stage-2 document (extra top-level key) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field injected"}} |
| AC-3.14 | tampered stage-2 document (first top-level key removed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-3.14 | tampered stage-2 document (malformed) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"import document is not valid JSON"}} |
| AC-3.14 | tampered stage-2 document (empty object) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document.format is required"}} |
| AC-3.14 | tampered stage-2 document (list) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-3.14 | tampered stage-2 document (null) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document must be an object"}} |
| AC-3.14 | tampered stage-2 document (foreign doc) -> 422 | PASS | 422 validation_failed | 422 {"error":{"code":"validation_failed","message":"document has unknown field teams"}} |
| AC-3.14 | refused documents changed nothing | PASS | unchanged | changed |
| AC-3.14 | stage-3 round trip of stage-2-imported state: every as_of answer (incl. 422 below the floor) unchanged | PASS | equal | [] |
| AC-3.14 | stage-3 imports a stage-1 export -> 204 | PASS | 204 | 204  |
| AC-3.14 | stage-1 import: exposures in plain, via [own package] | PASS | plain, via [own] | [{'deployment_id': 'd1', 'advisory_id': 'A1', 'ecosystem': 'plain', 'package': 'libz', 'version': '1.0.0', 'via': ['libz'], 'opened_day': 2, 'fix_by': 9, 'exploited': True, 'overdue': True}, {'deployment_id': 'd1', 'advisory_id': 'A2', 'ecosystem': 'plain', 'p... |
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
| AC-3.17 | healthy after SIGKILL within 60 s | PASS | <= 60 s | 1.2921537160291336 |
| AC-3.17 | after SIGKILL: every as_of 0..11 read and the current reads unchanged | PASS | equal | [] |
| AC-3.17 | after SIGKILL: repeats of releases with requires (incl. a refusal) and a plan: byte-equal | PASS | equal | [] |
| AC-3.17 | kill right after a release with requires #0: repeat returns the first response | PASS | 201 {"release":{"ecosystem":"wren","package":"api","version":"4.0.0","day":11,"requires":[{"package":"libz","range":{"introduced":"1.0.0","fixed":null | 201 {"release":{"ecosystem":"wren","package":"api","version":"4.0.0","day":11,"requires":[{"package":"libz","range":{"introduced":"1.0.0","fixed":null |
| AC-3.17 | kill right after a release with requires #1: repeat returns the first response | PASS | 201 {"release":{"ecosystem":"wren","package":"api","version":"4.1.0","day":11,"requires":[{"package":"libz","range":{"introduced":"1.0.0","fixed":null | 201 {"release":{"ecosystem":"wren","package":"api","version":"4.1.0","day":11,"requires":[{"package":"libz","range":{"introduced":"1.0.0","fixed":null |
| AC-3.17 | after kills: state, via, history == model | PASS | equal |  |
| AC-3.18 | 50 concurrent releases with requires, one key: identical 201 | PASS | 1 distinct 201 | [(201, '{"release":{"ecosystem":"wren","package":"api","version":"5.0.0","day":2,"requires":[{"package":"libz","range":{"introduced":"1.1.0","fixed":null}},{"package":"worker","range":{"introduced":null,"fixed":null}}]}}')] |
| AC-3.18 | 50 concurrent releases of one version with requires, different keys: one 201, 49 already_released | PASS | 1 + 49 | [(201, None), (409, 'already_released'), (409, 'already_released'), (409, 'already_released')] |
| AC-3.18 | 50 concurrent different releases with requires -> all 201 with their records | PASS | 201 x50 | [] |
| AC-3.18 | 50 concurrent plans, one key: identical 201 | PASS | 1 distinct 201 | [(201, '{"plan":{"day":3,"slots":4,"upgrades":[{"deployment_id":"d04","ecosystem":"wren","package":"libz","version":"1.1.0"},{"deployment_id":"d04","ecosystem":"wren","package":"api","version":"2.0.0"},{"deployment_id":"d04","ecosystem":"wren","package":"worke... |
| AC-3.18 | that plan meets rules 3 and 4 (20 deployments, shared wren slots) | PASS | no violation | [] |
| AC-3.18 | 50 concurrent plans for one day, different keys: one 201, 49 already_planned | PASS | 1 + 49 | [(201, None), (409, 'already_planned'), (409, 'already_planned'), (409, 'already_planned')] |
| AC-3.18 | the one concurrent plan meets rules 3 and 4 | PASS | no violation | [] |
| AC-3.18 | 50 mixed requests in flight (scans, releases with requires, as_of reads) -> all 2xx | PASS | 2xx | [] |
| AC-3.18 | as_of reads of past days during concurrent writes == the same reads before | PASS | unchanged | [] |
| AC-3.18 | state after concurrency == model | PASS | equal |  |

## Latency (ms) per endpoint

| endpoint | n | median | p95 | max |
|---|---|---|---|---|
| GET /_test/export | 2 | 2.6 | 2.6 | 2.6 |
| GET /advisories/{id} | 5 | 1.2 | 1.3 | 1.3 |
| GET /deployments/{id} | 3667 | 1.3 | 2.4 | 44.8 |
| GET /exposures | 1510 | 1.4 | 2.9 | 39.7 |
| GET /health | 4 | 32.1 | 39.1 | 39.1 |
| GET /summary | 847 | 1.4 | 2.7 | 42.4 |
| POST /_test/import | 24 | 1.6 | 33.9 | 52.0 |
| POST /_test/reset | 33 | 26.7 | 47.3 | 85.4 |
| POST /advisories | 156 | 12.5 | 21.5 | 27.2 |
| POST /advisories/{id}/exploited | 58 | 12.0 | 19.6 | 22.0 |
| POST /deployments/{id}/changes | 58 | 12.4 | 17.7 | 34.1 |
| POST /deployments/{id}/scans | 478 | 13.9 | 26.2 | 44.7 |
| POST /freezes | 54 | 11.6 | 19.0 | 29.9 |
| POST /plans | 270 | 15.0 | 38.6 | 57.6 |
| POST /releases | 786 | 13.3 | 35.4 | 50.2 |
| POST /tokens | 2 | 15.2 | 15.2 | 15.2 |
| POST /yanks | 65 | 13.4 | 24.9 | 36.4 |
