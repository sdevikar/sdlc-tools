# working-folder Specification

## Purpose
The working folder rules say which files in .devflow/ git tracks: the board, the charter, and the ignore file, and nothing else.

## Requirements

### Requirement: Tracked files in the working folder

Git SHALL track `.devflow/kanban.yaml`, `.devflow/ROADMAP.md`, and `.devflow/.gitignore`. Git SHALL ignore every other file in `.devflow/`.

#### Scenario: Fresh setup

- **WHEN** the user runs `/devflow:setup` in a project with no `.devflow/`
- **THEN** `git check-ignore -q .devflow/kanban.yaml` and `git check-ignore -q .devflow/ROADMAP.md` exit 1, and `git check-ignore -q .devflow/handoffs/x.md` exits 0

#### Scenario: Existing project

- **WHEN** `.devflow/.gitignore` lacks `!ROADMAP.md` and the user runs setup again
- **THEN** setup adds `!ROADMAP.md`, after the user approves the edit

### Requirement: Commit rule

The project rule SHALL tell the agent to commit `.devflow/kanban.yaml` when it changes and to commit no other file in `.devflow/`.

#### Scenario: Board edited

- **WHEN** the agent triages an idea into the board and the user asks for a commit
- **THEN** the commit includes `.devflow/kanban.yaml` and no handoff or plan file
