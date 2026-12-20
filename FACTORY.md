# FACTORY.md

A four-seat software factory that runs in one Band Desktop room with one chain of command. The
human posts one job message to the Lead. The Lead opens one stage at a time, turns its spec into
acceptance criteria, gives every order and receives every report. The Developer builds, and the Reviewer and Verifier check every handoff independently. The human gets
one DONE report at the end. No human-written product code, and no steering in between.

## Seats

| Seat      | Harness     | Model             | Effort | Owns                                                    |
|-----------|-------------|-------------------|--------|---------------------------------------------------------|
| Lead      | Claude Code | claude-opus-5-5   | high   | Stage gating, `PLAN.md`, orders, `STATUS.md`, tags, pushes, `AAR.md`, DONE |
| Developer | Claude Code | claude-opus-5-5   | high   | Product code, tests, `Dockerfile`, `RUN.md` per stage   |
| Reviewer  | Claude Code | claude-opus-5-5   | high   | `review/`: blocking and non-blocking findings           |
| Verifier  | Claude Code | claude-opus-5-5   | high   | `verify/`: the PASS/FAIL verdict from running the checks |

Each seat's full instructions are in [`mandates/`](mandates/), one file per seat, named after the
seat as Band Desktop shows it. Each starts with its `Harness:`, `Model:` and `Effort:` lines. They
don't change between jobs and name nothing about any particular problem.

## How it's designed, and why

- **The Lead plans what it commands.** The seat that opens a stage's spec also writes its
  acceptance criteria, so there's no handoff between reading the spec and ordering the work.
- **One chain of command.** Only the Lead gives orders and every seat reports only to the Lead,
  so the room reads as a clean record of orders and reports. *Cost:* every handoff takes an extra
  hop through the Lead.
- **One stage at a time.** Only the Lead opens a stage's spec, and only after the stage before it
  passed. A passed stage's folder is frozen. Requirements arrive the way they do on real work.
- **Self-contained handoffs.** Every order pastes the complete task and the complete spec for the
  stage, split into numbered parts when long. No seat has to dig through the room. *Cost:* long
  messages, so more tokens per handoff.
- **Every requirement becomes an AC.** The Lead turns each requirement in the spec into a
  numbered, checkable acceptance criterion, and marks which ones a shipped check covers. The rest
  get the Verifier's own checks. This is how the factory builds to the spec instead of the tests.
- **Nobody grades their own work.** The Developer can't pass its work. The Reviewer and Verifier
  judge but can't change it. The Lead decides but touches no code.
- **Two independent checks on the same commit.** The Verifier asks "does it run and pass?" by
  running the job's checks in their strictest mode plus its own AC checks. It is the independent
  reviewer that runs the checks; the Developer's own pre-check is never evidence. The Reviewer asks "is
  it right against the spec, safe and maintainable?" by reading it. Both must pass.
- **Specific failures, bounded loops.** A FIX names exactly which ACs failed with evidence. After
  3 fails on one AC the Lead rewrites or splits the AC once, then rules on any further fail from
  the spec text alone. A stage gets at most 5 check rounds: on the 5th it passes if the job's
  checks pass and nothing left crashes, loses data or breaks security, and every remaining gap
  is written down in `STATUS.md` and `AAR.md`.
- **Checks stay inside the spec.** Every blocking finding cites spec text and stays within the
  limits the spec states. Time and memory limits are checked on input within the stated sizes,
  and input built bigger than the spec allows is never blocking, whatever it is called. The Lead
  overrules findings that don't follow this, and its rulings can never add a requirement, so
  checkers can't push the build into workloads the spec never asks for.
- **No silent seats.** The Lead re-sends any order with no reply after 20 minutes.
- **No human in the loop.** No seat asks the human anything. A blocker is recorded as the outcome.
- **Who did what is in git.** Each seat commits under its own name. Only the Lead pushes.
- **After-action review.** The Lead ends every run with `AAR.md`.

## Flow

```
Human --job--> Lead: opens stage n only after stage n-1 passed
                 |
                 +--writes PLAN.md: every requirement in the spec -> numbered AC
                 +--BUILD (task + spec + ACs)---> Developer --READY FOR CHECK--> Lead
                 +--CHECK (same, + commit)------> Reviewer --REVIEW OK / CHANGES--+
                 |                           \--> Verifier --VERIFY PASS / FAIL----+--> Lead
                 |
                 |   both pass on one commit -> tag stage-n-pass, push, freeze, open stage n+1
                 |   either fails            -> one FIX to Developer with all evidence
                 |   same AC fails 3 times   -> Lead rewrites the AC, then a fresh BUILD
                 |
                 +--AAR.md + DONE--> Human
```

## Stand it up

1. Create four seats in Band Desktop: Lead, Developer, Reviewer, Verifier. Paste each
   seat's file from `mandates/` into its instructions. Use Claude Code with the models above.
2. Put all four in one room. Check that each seat answers an `@handle` message.
3. Create an empty result repository with a `.gitattributes` that forces LF line endings, and
   give every seat its absolute path.
4. Clear any saved memory or global instructions the seats would load, so the room holds all the
   input.
5. Post the job message below to the Lead. Then stay out of the room until DONE.

## The job message

We dispatch **one stage per room**: a fresh room for each stage, with one job message as its
only human input. Usage limits can reset between stages, and each room's delivery time counts
only its own work. The room logs are committed as `room-1.json` ... `room-4.json`.
`RUN-STAGES.md` in the factory repository has the exact messages we used. The general shape,
for a run of all stages in one room, is below.

Fill in the paths and post it as the only human message of the run.

```
@<lead handle> New job. Run it through the factory per your mandate. Report DONE when the last
stage passes or the run has to stop.

Roster:
Lead = @<lead handle>
Developer = @<developer handle>
Reviewer = @<reviewer handle>
Verifier = @<verifier handle>

Workspace root: <absolute path>
Kickoff package (specs and checks): <absolute path>
Track: <track name>
Result repository: <absolute path>   (commit here; the Lead pushes)
Stages: <n>. Folder per stage: stage-1/ ... stage-<n>/, each a complete service with its own
Dockerfile, RUN.md and source. Stage n starts as a copy of stage n-1 (no nested .git).

Specs, one per stage (open each only when its stage starts):
  <path>/spec/stage-1.md ... stage-<n>.md

How to check a stage (one check at a time on this machine):
  fast:  <exact command for a quick check of stage N>
  final: <exact command for the isolated check of stage N>
A stage folder counts when the check prints "<the line that means it counts>".
Repository check (layout, seat files, credential scan): <exact command>
  (room.json and usage.json are added by the human after the run; ignore findings about them)

Build each stage from its own spec, starting from the previous stage's code. Do not open a later
spec until the stage before it is complete, and do not change a stage folder once the next spec
is open. Keep every seat busy within the current stage.
```

## Repository layout (the submission)

```
README.md        team, track, how to read this repository
FACTORY.md       this file
mandates/        lead.md, developer.md, reviewer.md, verifier.md
room-1.json ...  one room per stage, each downloaded from Band (Download full session), unchanged
usage.json       token use per model, from the event's usage command
stage-1/ ...     one complete service per finished stage
PLAN.md, STATUS.md, AAR.md, review/, verify/   written by the seats during the run
```

## Measured cost and time

From the submitted run (`STATUS.md`, `AAR.md`, the room logs and `usage.json`). Every seat ran
Claude Code on claude-opus-5-5 at high effort, on one Windows laptop with Docker in WSL2.

| Stage | Wall-clock time | Check rounds | FIX orders |
|-------|-----------------|--------------|------------|
| 1     | 1 h 48 m        | 2            | 1          |
| 2     | 1 h 38 m        | 2            | 1          |
| 3     | 22 h 47 m (about 6 h 40 m of it idle after a network outage) | 4 | 3 |
| 4     | 23 h 30 m (about 25 m idle after a network outage) | 2, then 2 tuning rounds | 1 |

Delivery time read from the room logs (first to last seat message): 2 h 02 m, 1 h 43 m, 22 h 52 m and 23 h 43 m, about 50 h 20 m in total. Model spend for the whole submitted run (`usage.json`, 16 Claude Code
sessions: four seats in four stage rooms, all claude-opus-5-5): 3.61 M output tokens, 18.4 M cache
writes, 814 M cache reads and 7.8 K uncached input tokens, about **$327** at API list prices
($4 / $5 / $0.20 / $20 per million for input / cache write / cache read / output). The run was paid
for with a Claude Max subscription, so the dollar figure is what the same tokens would cost on the
API, not what we paid. Nearly all input was cache reads: the seats re-read the room and the plan
every turn, and caching made that cheap. `usage.json` leaves out the twelve earlier sessions in
the same workspace (the practice run and the abandoned first attempt, about $220 more at the same
prices) with `--exclude`, because they are not the run being submitted. What the time went on: stages 1 and 2 were one build,
one review finding, one fix. Stages 3 and 4 spent most of their rounds on the spec's 1-second
limit at full volume: the plan search over requirement chains is a hard combinatorial problem,
and the Verifier measured it at the largest sizes the spec states every round until it held.
Stage 4's job also allowed at most three tuning rounds toward a score goal once the checks passed:
round 1 raised the estimate on fresh seeds from 62.2 to 65.3 (better on all 12 quarters), round 2
found nothing better after trying ten variants, and the band stopped there and tagged the best
passing version.

## How the factory catches and recovers from bad work

**Stage 1: a crash the shipped checks never asked about.** The Developer's first build passed
every shipped check (8/8 isolated) and the Verifier's 771 own checks. The Reviewer read the
request path and found that one malformed request target (`//[`, `//a:b@`, `//:99999`) threw an
uncaught error outside the request guard and killed the whole service (`review/REVIEW-1-1.md`, R1).
The Lead held the stage, sent one FIX quoting the finding, and the Developer moved URL parsing
inside the guard and added `stage-1/test/targets.test.js` (commit `c53f4fc`). Round 2 passed with
REVIEW OK and 834/834 own checks. The shipped checks were green before and after; only the review
saw it.

**Stage 2: both checkers caught the same UI state.** An empty dashboard token was blocked by the
browser's own form validation, so the spec's error state never showed and the fleet stayed on
screen. The Reviewer found it at phone and desktop sizes with screenshots; the Verifier's
dashboard check failed on it independently. One FIX (`aee8174`), then both passed.

**Stage 3: a performance cliff inside the spec's limits.** The Reviewer showed the requirement
search was exponential on a 30-package chain (5 s to 26 s, `review/REVIEW-3-1.md`), and the
Verifier timed plans at the spec's full volume (300 deployments, 3,000 releases) every round:
1.5 s, then 23 s, then 45 s on harder shapes, then 883 ms. After three strikes the Lead rewrote
the acceptance criterion more precisely once (AC-3.16a/b/c) instead of re-planning it again, and
round 4 passed (`36ecd46`). The Reviewer cross-checked the final search against brute force on
53,923 generated cases.

**Recovering from the first attempt.** See the first-attempt entries below: the checkers once
tested inputs far past the spec's limits for six rounds. We stopped that run, tightened rule 6,
and restarted the whole submitted run in a fresh room and repository.

## What we tried that didn't work

- A five-seat version with a separate Planner. Every stage paid an extra handoff and another
  seat re-reading the room, for work the Lead already had in hand after reading the spec. We
  merged planning into the Lead.
- Practice run 1: stage tags were made as plain tags, which `git push --follow-tags` skips, so
  they never reached GitHub. The Lead now makes annotated tags and pushes each one by name.
- Toy practice run (all 4 stages passed): the run stalled 8.5 hours when two seats hit a plan
  usage limit, and one finished report never reached the room. Every seat now re-posts its last
  report after any pause, and the submitted run uses a plan with headroom.
- Toy practice run, stage 4: the Verifier passed a commit the Reviewer rejected. A later stage
  allowed much larger values, and the page from an earlier stage showed them wrong. The Lead now
  adds "still holds at the new extremes" ACs whenever a stage widens an input, and the Verifier
  tests edge values through every surface, not only the new one.
- First submitted attempt, stage 2: the run spent 6 check rounds and about 14 hours on one
  requirement. The Reviewer and Verifier kept testing imports thousands of times larger than the
  volume the spec states, and the three-strikes rule only re-planned the AC instead of capping
  it. We stopped that run, fixed the factory and started a fresh room and repository. Now every
  blocking finding has to cite spec text and stay within the spec's stated limits, the Lead
  gates findings before sending a FIX and overrules any that don't, an AC is never re-planned
  twice, and a stage has a 5-round limit. We also moved every file the first attempt left in the
  seats' workspace out of it, so the fresh run starts with nothing from earlier runs.
- Submitted run, between stage 1 and stage 2: looking back at that first attempt, five of its six
  stage 2 rounds went to made-up "hostile" inputs far larger than the spec's stated volume, and
  a Lead ruling applied the time and memory limits to them. Our rule already kept checks inside
  the spec's bounds, but it left room to call oversized input a security issue. Before
  dispatching stage 2 we closed that: limits are checked on input within the stated sizes,
  oversized input is never blocking whatever it is called, and a ruling can never add a
  requirement or widen a limit. This is the only change made to the mandates during the
  submitted run; stage 1 ran on the earlier wording, which is in the git history.
- Submitted run, stage 3, network outage: at about 10:40 CT (16:40 UTC) on 18 December the
  Developer's turn failed with "API Error: Can't reach the API server (ENOTFOUND)" when the
  host's internet dropped. Band seats only act on a new room message, so the band sat idle
  until the operator noticed: restarting the seat and "Resume agents in this room" cleared the
  error but did not start a turn. At 17:22 CT the human posted one message to the Lead in the
  stage 3 room: "Infrastructure notice only, no new instructions: the Developer's session
  stopped this morning on a network error (API Error: Can't reach the API server, ENOTFOUND)
  and was restarted at 13:55. Carry on per your mandate." It carried no design, verdict or
  hint; the Lead re-sent its own build order and the stage passed in the next round. The same
  thing happened once more in stage 4: at about 11:05 CT on 19 December the Developer failed with
  the same ENOTFOUND error; the seat was restarted and at 11:31 CT the human posted the same
  kind of notice ("Infrastructure notice only, no new instructions: the Developer's session
  stopped at about 11:05 on a network error (API Error: Can't reach the API server, ENOTFOUND)
  and was restarted. Carry on per your mandate."). These two notices are the only human
  messages in any room besides the four dispatches. What it cost: about 6.7 idle
  hours of stage 3's wall time and about 25 minutes of stage 4's. What we'd change: a watchdog outside the room that
  restarts a seat's failed turn on its own, so no human message is needed.
- Toy practice run, stage 4: the Lead sent a FIX before the second verdict arrived, so the fix
  went out in two parts. The Lead now waits for both verdicts and sends one FIX.
