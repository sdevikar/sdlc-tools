# Proposal

## Why

A project has no fixed finish line, so "what next?" has no answer, and new ideas move the goal. mission-ctrl tried to fix this with a Python store and a state machine. It overlaps devflow, OpenSpec, and kanban, and nobody used it. Also, Claude learns when to use each devflow skill only from a rule file that setup copies into each project. The copy goes stale after a plugin update, and it says where files go, not when to use what.

## What Changes

- A SessionStart workflow map replaces the copied `.claude/rules/devflow.md`. The hook prints the map, a digest of the project charter, and the handoff pointer. The map holds only *when*. The skills hold *how*.
- New skill `devflow:charter`: an interview that writes `.devflow/charter.md` (goal, done means, process, out of scope, parking lot, rejected ideas, and a dated log of changes).
- New skill `devflow:triage`: proposes a bin (`mvp`, `nice-to-have`, `out-of-scope`) for an idea, with a reason. The user confirms. It writes the entry to `.devflow/kanban.yaml` and creates the board if it is missing.
- New skill `devflow:next`: one recommendation and one runner-up, ranked against the charter.
- `.devflow/.gitignore` also re-includes `charter.md`.
- Setup stops copying the rule file. It offers to delete an old copy. It asks one question: "Use OpenSpec here?"
- **BREAKING**: `scripts/latest_handoff.py --hook` is removed. `scripts/session_start.py` replaces it.

## Capabilities

### New Capabilities

- `workflow-map`: what SessionStart prints.
- `charter`: the charter file and its skill.
- `triage`: binning ideas on the board.
- `next`: the recommendation.

### Modified Capabilities

- `working-folder`: `charter.md` joins the tracked files.

## Impact

- New: `scripts/session_start.py`, `references/workflow-map.md`, `skills/{charter,triage,next}/SKILL.md`, `tests/test_session_start.py`.
- Changed: `hooks/hooks.json`, `scripts/latest_handoff.py`, `tests/test_latest_handoff.py`, `skills/setup/SKILL.md`, `skills/handoff/SKILL.md`, `CLAUDE.md`, `README.md`, `plugin.json` (0.5.0).
- Removed: `references/devflow-rule.md`.

## Non-goals

- A gate or judge that blocks work. The skills recommend; the user decides.
- A store, a state machine, or a design gate. OpenSpec and superpowers cover those.
- Reading the user's prompts to catch new ideas.
