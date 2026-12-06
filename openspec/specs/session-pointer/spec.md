# session-pointer Specification

## Purpose
The session pointer tells a new or compacted session which handoff to continue from, in at most 3 lines.

## Requirements

### Requirement: Pointer on start, resume, clear, and compaction

The SessionStart hook SHALL print a pointer to the current handoff when the session starts, resumes, clears, or compacts.

#### Scenario: After auto-compaction

- **WHEN** the session compacts and an open handoff matches the branch
- **THEN** the agent receives the pointer in its context

### Requirement: Current handoff selection

The current handoff SHALL be the file in `.devflow/handoffs/` whose `branch` matches the current branch, whose `status` is not `done`, and whose modification time is the newest.

#### Scenario: Older file updated in place

- **WHEN** an older-named handoff is updated after a newer-named one
- **THEN** the pointer selects the updated file

### Requirement: Pointer content

The pointer SHALL be at most 3 lines: the `summary` line if it exists, the `next` line if it exists, and the handoff path with `/devflow:pickup`.

#### Scenario: Handoff with summary and next

- **WHEN** the handoff has `summary` and `next`
- **THEN** the pointer reads "Last session: <summary>", "Next: <next>", and "Handoff: <path>. Run /devflow:pickup to continue."
