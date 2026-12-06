## Why

Anthropic's AI-native SDLC playbook starts the lifecycle with `intent.md`: a proto-spec in the originator's own words, committed to an `intent/` folder in the product repo and read by the next stage. devflow's charter does the same job in a private format, in a folder that git ignores in some repos. Switching to the playbook's format makes the first artifact a public convention and puts it in git.

## What Changes

- **BREAKING** `/devflow:charter` is replaced by `/devflow:intent`. It writes `intent/<id>/intent.md` in the playbook template: title, `Author: <name>. Status: <status>.`, Problem, Proposed outcome, Affected users and systems, Constraints, Open questions.
- Each intent has a status: `draft`, `accepted`, `done`, or `rejected`. The user accepts an intent after reviewing and correcting it; the commit records the acceptance.
- The Proposed outcome lines are checkboxes, so `next` can tell when an intent is done. This is the only devflow addition to the playbook template.
- The session start digest prints the accepted intents (title, Proposed outcome, Constraints) instead of the charter.
- `triage` bins ideas against the accepted intents. An idea that serves a new goal gets an offer to capture it as its own intent. Out-of-scope ideas stay on the board only.
- `next` ranks against the unchecked outcomes of the accepted intents. A draft intent that waits for review counts as a blocking item.
- The charter's Process section moves to the project's `CLAUDE.md`, where the playbook keeps conventions and verification commands. Its Changes log is replaced by git history.
- `.devflow/.gitignore` no longer re-includes `charter.md`. Setup offers to convert an existing `.devflow/charter.md`.

## Capabilities

### New Capabilities
- `intent`: The intent file: its home, template, status values, and how the user accepts, updates, finishes, or rejects it.

### Modified Capabilities
- `charter`: All requirements removed; the `intent` capability replaces them.
- `triage`: Bins against accepted intents; out-of-scope ideas no longer edit a charter.
- `next`: Ranks against accepted intents; done means every accepted intent is done.
- `workflow-map`: The session start digest reads accepted intents instead of the charter.
- `working-folder`: Git no longer tracks a charter in `.devflow/`.

## Impact

- Code: `scripts/session_start.py` and `tests/test_session_start.py`.
- Skills: `charter` renamed to `intent`; `triage`, `next`, `setup`, and `handoff` updated.
- Docs: `references/workflow-map.md`, `README.md`, `CLAUDE.md`, the root `README.md`, and `docs/decisions.md`.
- Projects with a `.devflow/charter.md` keep working; the digest stops showing it until the user converts it with `/devflow:intent`.
