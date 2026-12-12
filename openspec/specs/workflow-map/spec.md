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

### Requirement: Phase status at session start

When the board exists (`KANBAN_BOARD` relative to the git root, else `.devflow/kanban.yaml`), the digest SHALL print one line for each roadmap phase after the `Phases:` line, built from the board's phase tags and lanes. Each card SHALL count once, in the first roadmap phase among its tags. Done SHALL mean the Done or Archived lane.

#### Scenario: Board with progress

- **WHEN** `v1` has three cards (one Archived, one In Progress with status `6/8 tasks`) and `v2` has one card
- **THEN** the digest holds `v1: 1/3 done, 1 in progress (some 6/8 tasks)` and `v2: 0/1 done`

### Requirement: Untagged cards at session start

After the phase lines, the digest SHALL name each board card that has no bin tag, or that is `mvp` with no phase tag. It SHALL tell the agent to offer `devflow:triage` for each and to write the tags to the existing card.

#### Scenario: Cards with no tags

- **WHEN** one card has no tags and one `mvp` card has no phase tag
- **THEN** the digest has one line that names both cards and `devflow:triage`
