# Dark Factory - team Forwardops

Entry for the Dark Factory Hackathon (Starfield Labs x BAND, Dec 14-21, 2026). Track: exposure.

Four Claude Code seats in Band Desktop build a service one stage at a time, one room and one job message per
stage, with no human-written product code. One chain of command runs through the Lead:

- **Lead** opens each stage, turns its spec into numbered acceptance criteria, gives every order, collects every report, decides pass or fix, and
  reports DONE with an after-action review.
- **Developer** writes the code, the tests and the container for the current stage.
- **Reviewer** reads every change against the spec for correctness, safety and maintainability.
- **Verifier** runs the event's checks in their strictest mode, plus its own check of every AC.

A stage passes only when the Reviewer and the Verifier both approve the same commit.

## How to read this repository

- How the factory works and how to stand it up: [FACTORY.md](FACTORY.md)
- Seat instructions: [mandates/](mandates/)
- The services the factory built: `stage-1/` ... `stage-4/`, each with its own `RUN.md`
- The room logs, one per stage: `room-1.json` ... `room-4.json`. Token use: `usage.json`
- The seats' working files: `PLAN.md`, `STATUS.md`, `AAR.md`, `review/`, `verify/`
