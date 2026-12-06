# session-handoff Specification

## Purpose
The session handoff is one snapshot file per session, rewritten in place, that tells the next session the goal, decisions, dead ends, and next steps.

## Requirements

### Requirement: One handoff per session

The handoff skill SHALL record the session ID in the `session` frontmatter key. If a handoff with the current session ID exists in `.devflow/handoffs/`, the skill SHALL rewrite that file in place and keep its name. Otherwise it SHALL create a new file.

#### Scenario: User asks twice in one session

- **WHEN** the user asks for a handoff, works more, and asks again
- **THEN** one file exists for the session, and it holds the latest state

#### Scenario: Request after a compaction

- **WHEN** the session compacts and the user asks for a handoff
- **THEN** the skill finds and rewrites the file with the same session ID

#### Scenario: Older handoffs

- **WHEN** a handoff from another session exists for the same branch
- **THEN** the skill does not edit or delete it

### Requirement: Snapshot content

The handoff SHALL describe the current state, not the history. Each update SHALL rewrite every section and SHALL NOT append update sections. The handoff SHALL NOT list commits or changed files. A **State** section SHALL hold at most 3 outcomes in the user's words. The document SHALL stay within about 40 lines after the frontmatter. The skill SHALL remove each line that `git log` or `git diff` can already tell the reader.

#### Scenario: Several commits since the last update

- **WHEN** the session made five commits
- **THEN** the handoff states the resulting outcomes and lists no commits

### Requirement: Frontmatter

The frontmatter SHALL hold `branch`, `head`, `base`, `pr`, `status`, `session`, `summary`, and `next`. `summary` SHALL be one line that says where the work stands. `next` SHALL be one line that names the first next step.

#### Scenario: Pointer reads the summary

- **WHEN** the handoff is written
- **THEN** `summary` and `next` each hold a single line of text
