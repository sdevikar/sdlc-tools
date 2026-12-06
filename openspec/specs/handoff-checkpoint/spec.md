# handoff-checkpoint Specification

## Purpose
The checkpoint asks the session agent, at each work milestone, to keep the handoff current, so a session that ends for any reason leaves a recent handoff.

## Requirements

### Requirement: Milestone detection

The Stop hook SHALL ask for a handoff update only when at least one milestone signal is newer than the session's last checkpoint. Uncommitted edits, context use, and elapsed time SHALL NOT count as signals.

#### Scenario: Commit during the session

- **WHEN** the agent commits and then ends its turn
- **THEN** the hook asks the agent once to decide if the handoff needs an update, and names the new commit as the reason

#### Scenario: Only uncommitted edits

- **WHEN** the agent edits source files without a commit and ends its turn
- **THEN** the hook asks nothing

#### Scenario: Handoff already current

- **WHEN** this session's handoff file is newer than every new signal
- **THEN** the hook asks nothing and records the signals as handled

### Requirement: Milestone signals

The signals SHALL be: HEAD differs from the recorded HEAD; a file under `.devflow/plans/`, `.devflow/analysis/`, `.devflow/research/`, or `.devflow/reviews/` changed; an OpenSpec change under `<root>/openspec/` or `<root>/*/openspec/` was archived or got its last task checked.

#### Scenario: OpenSpec change archived

- **WHEN** the agent archives an OpenSpec change and ends its turn
- **THEN** the hook asks once and names the change

#### Scenario: New plan file

- **WHEN** the agent writes a file in `.devflow/plans/` and ends its turn
- **THEN** the hook asks once and names the file

### Requirement: Baseline at session start

The SessionStart hook SHALL record the current HEAD and time as the checkpoint baseline for the session, unless a baseline for that session already exists.

#### Scenario: Commit in the first turn

- **WHEN** a session starts and the first turn ends with a new commit
- **THEN** the hook detects the commit as a signal

#### Scenario: Compaction mid-session

- **WHEN** the session compacts
- **THEN** the existing baseline stays unchanged

### Requirement: Loop guards

The hook SHALL exit with no output when `stop_hook_active` is true. It SHALL record the signals as handled before it asks, so the same signal never asks twice. Writing a handoff SHALL NOT count as a signal.

#### Scenario: Continuation after the request

- **WHEN** the agent finishes the handoff update and ends its turn again
- **THEN** the hook exits with no output

#### Scenario: Same commit on a later turn

- **WHEN** a later turn ends with no new signal since the last request
- **THEN** the hook asks nothing

### Requirement: Fail open

On any error, a timeout, a folder with no `.devflow/`, or `DEVFLOW_CHECKPOINT=off` in the environment, the hook SHALL exit 0 with no output.

#### Scenario: Not a git repository

- **WHEN** the session runs outside a git repository
- **THEN** the hook exits 0 with no output

### Requirement: Request wording

The request SHALL use `hookSpecificOutput.additionalContext`, not `decision: "block"`. It SHALL name the signal. It SHALL tell the agent to update the handoff only if the next session needs the change, to report the path in one line if it updates, and to reply with only "Handoff current." if it does not. An empty reply makes Claude Code re-prompt the agent, so the request SHALL NOT ask for one.

#### Scenario: Agent finds nothing worth saving

- **WHEN** the agent decides the handoff needs no change
- **THEN** the agent replies "Handoff current." and writes no file
