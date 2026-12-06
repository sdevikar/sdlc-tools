# Proposal

## Why

A handoff exists only when the user remembers to ask for one. In 25 of 37 long sessions there was no handoff, even though the global CLAUDE.md asks the agent to "offer to write handoffs at a good stopping point". When the agent does offer, the offer costs the user an extra turn. Each handoff request also makes a new file, and the files read like a git log instead of a state snapshot.

## What Changes

- Add a `Stop` hook that detects a milestone from cheap, fixed signals. On a milestone, it asks the session agent once to decide if the handoff needs an update. The user does not need to answer.
- Milestone signals: a new commit; a new or changed file in `.devflow/{plans,analysis,research,reviews}`; an OpenSpec change archived or with all tasks checked. Context use, elapsed time, and uncommitted edits are not signals.
- **BREAKING** The handoff skill keeps one file per session and rewrites it in place. It no longer writes a new file per request.
- The handoff becomes a snapshot: no commit or file lists, at most 3 outcomes, about 40 lines. The space goes to decisions, dead ends, open questions, and the next step.
- Handoff frontmatter adds `session` and `summary`.
- The SessionStart pointer also fires after a compaction, and it prints the `summary` line.
- The pointer chooses the open handoff with the newest modification time, not the newest name timestamp.

## Capabilities

### New Capabilities

- `handoff-checkpoint`: when and how the Stop hook asks for a handoff update, and the guards that prevent loops.
- `session-handoff`: one handoff per session, updated in place, with snapshot content rules.
- `session-pointer`: the SessionStart pointer to the current handoff.

### Modified Capabilities

None. devflow has no baseline specs. The old design records were removed in commit 05694ce.

## Impact

- New: `scripts/checkpoint.py`, `tests/test_checkpoint.py`.
- Changed: `hooks/hooks.json`, `scripts/latest_handoff.py`, `tests/test_latest_handoff.py`, `skills/handoff/SKILL.md`, `README.md`, `.claude-plugin/plugin.json` (version 0.4.0).
- Requires Claude Code 2.1.314 or later. A test on 2026-11-23 confirmed Stop `additionalContext` and `stop_hook_active` on that version.
- Handoffs written before this change have no `session` key. The skill never updates them, and pickup still reads them.

## Non-goals

- No handoff on `SessionEnd`, `PreCompact`, or idle notifications.
- No model call inside the hook. The session agent makes every judgment.
- No signal from context use or elapsed time.
- No change to `/devflow:pickup` beyond the file it selects.
