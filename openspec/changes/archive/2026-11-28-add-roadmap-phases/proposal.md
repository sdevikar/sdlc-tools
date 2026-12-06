## Why

devflow keeps the project goal in `intent/<id>/intent.md`, a folder of many intents. A project has one goal and one roadmap. In Anthropic's playbook, an `intent.md` is one per change, and an OpenSpec `proposal.md` already plays that role. Claude Code gives `intent.md` no special meaning. Triage also cannot say which phase (v1, v2) an idea ships in.

## What Changes

- **BREAKING**: one tracked file, `.devflow/ROADMAP.md`, holds the project Goal, Constraints, and Phases. It holds definitions only, no status. Status stays on the board and in OpenSpec.
- **BREAKING**: `/devflow:roadmap` replaces `/devflow:intent`. devflow stops reading `intent/`.
- `/devflow:roadmap` offers one plain pointer line in the project `CLAUDE.md`, not an `@` import.
- `/devflow:triage` picks a bin and, for an `mvp` idea, a phase tag such as `v1`.
- `/devflow:next` ranks the open `mvp` items of the earliest unfinished phase first.
- The session start digest prints the roadmap Goal, Constraints, and phase names.
- `.devflow/.gitignore` tracks `ROADMAP.md`. Setup and handoff write the new line.

## Capabilities

### New Capabilities
- `roadmap`: the project roadmap file, its format, and the skill that writes it.

### Modified Capabilities
- `intent`: every requirement is removed. The roadmap replaces it.
- `triage`: bins and reasons read the roadmap, and `mvp` ideas get a phase tag.
- `next`: ranking and the done check read the roadmap phases and the board.
- `workflow-map`: the session start digest reads the roadmap.
- `working-folder`: git tracks `.devflow/ROADMAP.md`.

## Impact

- `devflow/skills/intent/` moves to `devflow/skills/roadmap/`. `triage`, `next`, `setup`, and `handoff` skills change.
- `devflow/scripts/session_start.py` and `devflow/tests/test_session_start.py`.
- `devflow/references/workflow-map.md`, `devflow/README.md`, `devflow/CLAUDE.md`, plugin version.
- `intent/` at the repo root is deleted. This repo's `.devflow/.gitignore` gets `!ROADMAP.md`.
- `openspec/changes/track-artifact-chain`: its `intent/<id>/plan.md` path no longer exists.
