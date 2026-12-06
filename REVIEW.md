# Review instructions

## Passes
Run three passes and tag each finding with its pass:
- Bugs: logic errors, broken edge cases, subtle regressions
- Security: injection risks, authentication gaps, secrets or PII in logs
- Compliance: the change matches its OpenSpec change or plan, the
  Constraints in `.devflow/ROADMAP.md`, and the rules in CLAUDE.md

## What Important means here
Reserve Important for findings that would break behavior, leak data
or breach a policy. Style and naming are nits.

## Cap the nits
Report at most five nits per review; summarize the rest as a count.

## Do not report
- `kanban/libs/kanban-core/package-lock.json`
