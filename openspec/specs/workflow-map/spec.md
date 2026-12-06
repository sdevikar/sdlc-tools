# workflow-map Specification

## Purpose
The workflow map tells the session agent, at each session start, when to use each devflow skill and what the project's finish line is.

## Requirements

### Requirement: Map content

The map SHALL list where each kind of working file goes, and which skill to use for each moment of work. It SHALL hold no procedure steps. It SHALL be at most 40 lines.

#### Scenario: Map size

- **WHEN** `references/workflow-map.md` is counted
- **THEN** it has 40 lines or fewer

### Requirement: What the user sees

The hook SHALL print no `systemMessage`. The session band shows the pointer to the user instead. With `--band`, the script SHALL print only the pointer lines as plain text, for the band.

#### Scenario: No handoff

- **WHEN** a set-up project has no open handoff for the branch
- **THEN** the output has `additionalContext` and no `systemMessage`

#### Scenario: Open handoff

- **WHEN** a set-up project has an open handoff for the branch
- **THEN** the output has `additionalContext` and no `systemMessage`
- **AND** `--band` prints the pointer lines that end `additionalContext`

### Requirement: Fail open

On any error, the hook SHALL print nothing and exit 0.

#### Scenario: Outside a git repo

- **WHEN** a session starts outside a git repo
- **THEN** the hook prints nothing and exits 0

### Requirement: Session start context

On SessionStart (startup, clear, resume, compact), the plugin SHALL print, as `additionalContext`, the workflow map, then the roadmap digest, then the handoff pointer. It SHALL print nothing when the git root has no `.devflow/` folder.

#### Scenario: Set-up project with a roadmap and a handoff

- **WHEN** a session starts in a project with `.devflow/ROADMAP.md` and an open handoff for the branch
- **THEN** the context holds the map, the roadmap digest, and the handoff pointer, in that order

#### Scenario: Project without setup

- **WHEN** a session starts in a git repo with no `.devflow/` folder
- **THEN** the hook prints nothing and exits 0

### Requirement: Roadmap digest

The digest SHALL print the Goal and Constraints bodies of `.devflow/ROADMAP.md`, each cut to 8 lines, and one line that names the phase headings in order. With no roadmap, it SHALL print one line that tells the agent to offer `/devflow:roadmap` once.

#### Scenario: No roadmap

- **WHEN** `.devflow/ROADMAP.md` is missing
- **THEN** the digest is one line that names `/devflow:roadmap`

#### Scenario: Roadmap with phases

- **WHEN** the roadmap has phases `v1: Core` and `v2: Polish`
- **THEN** the digest holds the Goal, the Constraints, and the line `Phases: v1: Core, v2: Polish.`, and no phase bullets
