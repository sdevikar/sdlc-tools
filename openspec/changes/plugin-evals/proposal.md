## Why

The playbook runs an eval suite "on any change to CLAUDE.md, skills or hooks, since that configuration steers the agent and deserves the regression testing that code gets." It also says each production incident becomes an eval that stays in the suite.

devflow tests its scripts with `unittest`, but its skills have no regression check. Each skill change gets a hand-written live run in a scratch repo, and the run is lost with the job folder. Today's live run found a real bug (the digest did not say an intent was accepted), and nothing stops it from coming back.

Claude Code 2.1.314 has `claude plugin eval`. It runs cases from `evals/<case>/prompt.md` with graders, three runs per case, against a no-plugin baseline.

## What Changes

- Add `evals/` to the plugin with one case per behavior that the hand-run checks cover: the intent digest, triage of an out-of-scope idea, `next` with an accepted intent, and the checkpoint request after a commit.
- Each bug found in a live run becomes a case.
- `devflow/CLAUDE.md` replaces "run a live check before each commit that changes a hook" with "run `claude plugin eval .` before each commit that changes a skill, a hook, or the map".
- No CI. The repo has no `.github/` folder, and each run costs model usage.

## Capabilities

### New Capabilities
- `plugin-evals`: The eval suite for devflow's skills and hooks, and when to run it.

### Modified Capabilities
- None.

## Impact

- New `evals/`. `devflow/CLAUDE.md`, `README.md`.
- Cost: each case runs three times plus a baseline arm, on the user's plan or API key.
- Open question: does `claude plugin eval` fire SessionStart and Stop hooks in a case? The tasks check this first.
