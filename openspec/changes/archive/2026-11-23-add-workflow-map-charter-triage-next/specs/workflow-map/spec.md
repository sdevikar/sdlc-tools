## Purpose

The workflow map tells the session agent, at each session start, when to use each devflow skill and what the project's finish line is.

## ADDED Requirements

### Requirement: Session start output

On SessionStart (startup, clear, resume, compact), the plugin SHALL print, as `additionalContext`, the workflow map, then the charter digest, then the handoff pointer. It SHALL print nothing when the git root has no `.devflow/` folder.

#### Scenario: Set-up project with a charter and a handoff

- **WHEN** a session starts in a project with `.devflow/charter.md` and an open handoff for the branch
- **THEN** the context holds the map, the charter digest, and the handoff pointer, in that order

#### Scenario: Project without setup

- **WHEN** a session starts in a git repo with no `.devflow/` folder
- **THEN** the hook prints nothing and exits 0

### Requirement: Map content

The map SHALL list where each kind of working file goes, and which skill to use for each moment of work. It SHALL hold no procedure steps. It SHALL be at most 40 lines.

#### Scenario: Map size

- **WHEN** `references/workflow-map.md` is counted
- **THEN** it has 40 lines or fewer

### Requirement: Charter digest

The digest SHALL print the bodies of the charter sections Goal, Done means, Process, and Out of scope, each cut to 8 lines. With no charter, it SHALL print one line that tells the agent to offer `/devflow:charter` once.

#### Scenario: No charter

- **WHEN** `.devflow/charter.md` is missing
- **THEN** the digest is one line that names `/devflow:charter`

### Requirement: What the user sees

The `systemMessage` SHALL hold only the handoff pointer lines. With no open handoff, the hook SHALL print no `systemMessage`.

#### Scenario: No handoff

- **WHEN** a set-up project has no open handoff for the branch
- **THEN** the output has `additionalContext` and no `systemMessage`

### Requirement: Fail open

On any error, the hook SHALL print nothing and exit 0.

#### Scenario: Outside a git repo

- **WHEN** a session starts outside a git repo
- **THEN** the hook prints nothing and exits 0
