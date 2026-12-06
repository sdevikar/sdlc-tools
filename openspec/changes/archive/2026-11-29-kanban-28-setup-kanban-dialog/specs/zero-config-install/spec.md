# Spec Delta

## ADDED Requirements

### Requirement: Setup writes kanban.yaml without a dialog
The `/kanban:setup` skill SHALL call the mod's `kanban_board_setup` tool when the tool is available. The tool SHALL create or sync the board file without a dialog. The board file is `$KANBAN_BOARD` relative to the project root, or `kanban.yaml` when the variable is not set. The tool SHALL return a status line, `convert-needed`, or `error: <reason>`, and the setup summary SHALL report the outcome.

#### Scenario: Board file does not exist
- **WHEN** setup calls the tool and the board file does not exist
- **THEN** the tool scans `openspec/changes/` and `openspec/changes/archive/`, writes the board file, and returns "Kanban init: N entries created"

#### Scenario: Board file exists
- **WHEN** setup calls the tool and the board file exists in the `entries:` format
- **THEN** the tool merges the scan with the existing entries (it keeps `priority`, `notes`, `tags`, `assignee`, `githubIssue`, and user-moved lanes), writes the board file, and returns "Kanban sync: N updated, M unchanged"

#### Scenario: Board file has an unrecognized format
- **WHEN** setup calls the tool and the board file has no `entries:` line
- **THEN** the tool writes nothing and returns `convert-needed`

#### Scenario: openspec command fails
- **WHEN** setup calls the tool and `openspec list --json` fails
- **THEN** the tool writes nothing and returns `error: openspec list failed — <reason>`

### Requirement: Setup works without the mod
When the mod's setup tool is not available, the `/kanban:setup` skill SHALL scan the OpenSpec changes and write the board file itself.

#### Scenario: Harness with no mod
- **WHEN** `/kanban:setup` runs in a harness where the mod's setup tool is not available
- **THEN** the skill scans `openspec/changes/` and its archive, assigns lanes, and creates or syncs the board file

### Requirement: /init does not open a kanban dialog
The kanban-board mod SHALL NOT change or add to the behavior of the built-in `/init` command.

#### Scenario: User runs /init
- **WHEN** the user runs `/init` with the kanban-board mod loaded
- **THEN** `/init` runs as normal and no kanban dialog opens
