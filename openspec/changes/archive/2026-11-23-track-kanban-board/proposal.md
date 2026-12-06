# Proposal

## Why

The kanban board holds ideas, bins, and the reasons behind them. Today git ignores it, because it lives in `.devflow/`. Its history ("why did we drop X?") is lost, and a new clone starts with no board. The other files in `.devflow/` are per-session working notes. They go stale fast, and agents that search them act on stale facts, so they stay local.

## What Changes

- `.devflow/.gitignore` changes from `*` to `*`, `!.gitignore`, `!kanban.yaml`. Git then tracks the board and the ignore file, and still ignores everything else in `.devflow/`.
- `/devflow:setup` writes the new `.devflow/.gitignore`. It adds the two `!` lines to an existing file that holds only `*`.
- The handoff skill creates the same file when it is missing.
- The project rule says to commit `kanban.yaml` and no other file in `.devflow/`.
- A root `.gitignore` pattern that excludes `.devflow/` blocks the `!` lines. Git cannot re-include a file under a folder that a parent pattern excludes (git docs). Setup reports this case.

## Capabilities

### New Capabilities

- `working-folder`: what git tracks in `.devflow/`.

### Modified Capabilities

None.

## Impact

- Changed: `skills/setup/SKILL.md` (Step 4 and Step 7 text), `skills/handoff/SKILL.md` (Step 3), `references/devflow-rule.md`.
- `kanban.html` stays ignored.
- Each worktree keeps its own board, so each branch carries its own copy. A merge can conflict on entries edited by hand. Sync rebuilds the OpenSpec entries.

## Non-goals

- Tracking handoffs, reviews, plans, research, or analysis.
- A shared board across worktrees.
