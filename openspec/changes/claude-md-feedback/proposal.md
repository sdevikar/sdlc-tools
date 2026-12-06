## Why

The playbook makes `CLAUDE.md` the place where the team's lessons land. Three rules from it are missing in devflow:

- "When Claude makes a mistake twice, the correction goes into CLAUDE.md."
- A `## Verifying your work` block lists the build, test, and lint commands with their healthy output, and says to run them before reporting a task done.
- "Review findings feed back into CLAUDE.md. ... Review also flags when a change has made CLAUDE.md outdated."

devflow's review loop verifies and rates findings, but the lesson stays in a gitignored report. Setup never checks that `CLAUDE.md` says how to verify work.

## What Changes

- Setup checks the project `CLAUDE.md` for a `## Verifying your work` block. If it is missing, setup drafts one from the repo's build and test commands and asks before it writes. With no `CLAUDE.md`, setup offers `/init` first.
- The review loop checks each verified finding against earlier review reports and `git log`. When the same mistake shows up a second time, the report offers one `CLAUDE.md` line that would prevent it.
- The review loop flags `CLAUDE.md` lines that the change under review makes wrong, such as a renamed command.
- No edit to `CLAUDE.md` happens without the user's approval.

## Capabilities

### New Capabilities
- `claude-md-feedback`: How setup and the review loop keep the project `CLAUDE.md` current: the verification block, the mistake-twice rule, and stale lines.

### Modified Capabilities
- None.

## Impact

- `skills/setup/SKILL.md`, `references/review-loop.md`, `README.md`.
- The intent `devflow-continuity` has the constraint "No new review logic." The two review-loop rules read earlier findings; they do not find new bugs. The user decides if this fits the constraint.
