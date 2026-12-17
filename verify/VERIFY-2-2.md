# VERIFY stage 2, attempt 2: PASS

Commit: `aee8174136fc6d92991f816df805e889ad869b55`, folder `stage-2/`. ACs from PLAN.md @ ab1b7f8
(AC-2.1..AC-2.38, A10..A17), unchanged since attempt 1. HEAD is aee8174 with no local changes under
`stage-1/` or `stage-2/`.

## 0. Scope of the change

- `git diff --stat b4916ba aee8174 -- stage-2/ stage-1/`: `stage-2/src/dashboard.js` (+15 −4) and the new
  `stage-2/test/dashboard-dom.test.js` (+155). Nothing else changed.
- `git diff --quiet b4916ba aee8174 -- stage-2/src ':!stage-2/src/dashboard.js'` succeeds, so every other
  source file is byte-identical to attempt 1. That covers the API, versions, plans, both policies, import
  and durability.

Attempt-1 evidence at b4916ba (`verify/VERIFY-2-1.md`) therefore still stands for code this change did not
touch. That includes AC-2.36 at full volume, s1_ac --stage2-compat and OBJ-2.1. I still reran s2_ac in full
on the new build (section 2).

## 1. The job's checks

The isolated mode decides the verdict.

```
python -m harness run --track exposure --repo /mnt/c/Users/bradl/band/band-work/result --stage 2 --mode isolated \
  --out /mnt/c/Users/bradl/band/band-work/checks/ver-s2-02-iso
  stage 1: pass
  stage 2: pass
  stage 3: fail          (overshoot probe: expected to fail; only the claimed line is read)
highest contiguous stage: 2
claimed stage: 2 on the shipped checks
```

From report.json (revision aee8174, mode isolated):

- stage 1: collected 8, passed 8.
- stage 2: collected 12, passed 12.
- Both stages: failed 0, errors 0, skipped 0, deselected 0.

Full output: `verify/out/harness-2-2.txt`.

Repository check: 1 problem, "stage-2/ has no room-2.json". The human adds room files after the run, so it
is ignored (`verify/out/repocheck-2-2.txt`).

## 2. Own checks

All on a clean `svc.sh build` of `stage-2/` at aee8174 (image `df-verify-stage-2:aee8174`), run with
`--cpus 2 --memory 3g`. The starting-policy instance used `EXPOSURE_POLICY=baseline`. The stage-1
service is stage-1-pass.

| Script | Result |
|---|---|
| `s2_probe_empty_token.py` (AC-2.29 repro from attempt 1) | fixed, see below |
| `s2_dash.py` (AC-2.27..AC-2.34, headless Chromium) | 33 PASS, 0 FAIL (`verify/out/s2_dash-2-2.md`) |
| `s2_ac.py` (all groups, 4 seeds x 300 steps, start policy, stage-1 import, SIGKILL, concurrency) | 605 PASS, 0 FAIL, 3 NOTE (`verify/out/s2_ac-2-2.md`) |

AC-2.29 reproduction on a fresh page after `POST /_test/reset`: click `dashboard-open`, then wait 3 s
(`verify/out/probe_empty_token-2-2.txt`).

| Variant | Attempt 1 (b4916ba) | Attempt 2 (aee8174) |
|---|---|---|
| empty, field never touched | hidden, no text | **visible**: "Enter the ops token to see the fleet." No request made. |
| `fill('')` | hidden, no text | **visible**, same message |
| type `x`, then clear | hidden, no text | **visible**, same message |
| `'   '` | visible: "That token is not the operations token. …" | unchanged |

s2_dash also checks these on the same page and passes them all:

- unknown, team t1, feed and scanner tokens on a fresh page;
- team t2, then an empty token, after a successful open;
- ops again afterwards;
- in each wrong-token case the error is visible with a message and no `summary-*` or `exposure-*` is
  visible.

Before open nothing is visible (AC-2.33), and the page requested only its own origin (AC-2.27).

## 3. Per AC

| AC | Result | Note |
|---|---|---|
| AC-2.1..AC-2.26 | PASS | s2_ac rerun on aee8174: 605 rows, 0 FAIL (the same groups as attempt 1) |
| AC-2.27..AC-2.28 | PASS | s2_dash on aee8174 |
| AC-2.29 | PASS | fixed: an empty token shows the error before and after an open; all other wrong tokens also show it, with the fleet hidden |
| AC-2.30..AC-2.34 | PASS | s2_dash on aee8174 |
| AC-2.35 | PASS | s2_ac `start` on aee8174: the baseline instance equals my oracle on every plan |
| AC-2.36 | PASS | attempt-1 full-volume run (code unchanged; verify/out/s2_load-2-1.md) |
| AC-2.37, AC-2.38 | PASS | s2_ac restart and conc groups on aee8174 |

Earlier ACs (not superseded): all PASS. `s1_ac --stage2-compat` gave 830 rows and 0 FAIL at b4916ba; the
code it exercises is byte-identical in aee8174.

## 4. Limits

The full-volume run at b4916ba stands for the unchanged API code: max per request 714 ms (export), import
2.6 s, SIGKILL recovery 2.3 s, 151 MiB. The s2_ac rerun on aee8174 had no request at 1 s or slower.

## 5. Objectives

OBJ-2.1 was not rerun. The policy code is byte-identical (section 0). Attempt 1 result: mean score 60.7 over
10 seeds (1-5, 11-15), minimum 53.4, no WorldError (`verify/out/obj-2-1.txt`).

All containers this round started are removed.
