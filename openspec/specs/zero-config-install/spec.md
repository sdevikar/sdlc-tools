# zero-config-install Specification

## Purpose
Enables zero-configuration installation: after one `/plugin install` command and one
`/kanban:setup` invocation, Claude Code loads the pane mod, registers all skills, and has a
working `kanban.yaml`. No manual settings edits or symlinks are needed.

## Requirements

### Requirement: Plugin install loads the mod and all skills

Running `/plugin install kanban --marketplace sdevikar/sdlc-tools` SHALL load the
`register.tsx` mod and make all skills available under the `kanban:` namespace, with no manual
`CLAUDE_CODE_PLUGIN_DIRS` edits or symlink creation.

#### Scenario: Fresh install, no prior `.claude/settings.json`

- **WHEN** a contributor runs `/plugin install kanban --marketplace sdevikar/sdlc-tools`
  at project scope in a freshly cloned repo
- **THEN** Claude Code loads the mod, registers skills under `/kanban:*`, and writes an
  `enabledPlugins` entry to `.claude/settings.json`

#### Scenario: Re-install is idempotent

- **WHEN** the install command is run again on a machine that already has the plugin
- **THEN** Claude Code updates or reuses the existing installation without error

### Requirement: `hooks/hooks.json` uses modules format

The repo-root `hooks/hooks.json` SHALL use `{ "modules": [...] }` format so the TypeScript mod
loads when the plugin is installed.

#### Scenario: Plugin validates without hooks errors

- **WHEN** `claude plugin validate .` runs against the repo root
- **THEN** the command reports no errors for the hooks component

### Requirement: `marketplace.json` is a valid marketplace listing

`.claude-plugin/marketplace.json` SHALL contain the `plugins` array with a `source` entry so
the install command can resolve the plugin.

#### Scenario: Marketplace resolves the plugin

- **WHEN** Claude Code reads `.claude-plugin/marketplace.json`
- **THEN** it finds exactly one entry with `"name": "kanban"` and `"source": "./"` under
  `plugins`

### Requirement: Setup skill handles post-install steps

The `/kanban:setup` skill SHALL check that openspec is available, initialize openspec
if needed, and create or sync `kanban.yaml` — in one invocation, with no manual shell commands
from the user. The skill SHALL NOT build `libs/kanban-core` and SHALL NOT run `npm install`
on the consumer project.

#### Scenario: Fresh clone with nothing built

- **WHEN** a user invokes `/kanban:setup` in a project with openspec on `PATH`, no
  `openspec/config.yaml`, and no `kanban.yaml`
- **THEN** the skill runs `openspec init`, creates `kanban.yaml`, and prints a success summary

#### Scenario: Project has no libs/kanban-core

- **WHEN** a user invokes `/kanban:setup` in a project that has no `libs/kanban-core/` directory
- **THEN** the skill completes without a warning or error about `libs/kanban-core`

#### Scenario: openspec is not installed

- **WHEN** a user invokes `/kanban:setup` and `openspec` is not on `PATH`
- **THEN** the skill asks the user before it installs openspec, and it does not change the
  project's `package.json`

#### Scenario: Re-run is idempotent

- **WHEN** `/kanban:setup` is run again after a successful setup
- **THEN** it skips already-complete steps and prints the same summary without error

### Requirement: Setup is non-destructive

The setup skill SHALL NOT overwrite an existing `kanban.yaml` with default content; it SHALL
invoke the sync path instead.

#### Scenario: `kanban.yaml` already exists

- **WHEN** `/kanban:setup` runs and `kanban.yaml` already exists at the project root
- **THEN** the skill invokes the sync path (not the init path) and preserves existing entries

### Requirement: README setup section uses plugin install

The README setup section SHALL replace the manual "Auto-load the mod" and "Link project skills"
steps with `/plugin install kanban --marketplace sdevikar/sdlc-tools` and
`/kanban:setup`.

#### Scenario: README setup section contains the two-command install

- **WHEN** a contributor reads the setup section of README.md
- **THEN** they see `/plugin install kanban --marketplace sdevikar/sdlc-tools` and
  `/kanban:setup` as the install steps, with no manual `CLAUDE_CODE_PLUGIN_DIRS` edits or
  symlink commands

### Requirement: Plugin files resolve independent of session directory

Plugin skills and the mod SHALL NOT find plugin files through the session working directory.
The session working directory SHALL be used only for project data: `kanban.yaml` and `openspec/`.

#### Scenario: Plugin used in a project other than the kanban repo

- **WHEN** the plugin is installed in project `P`, and `P` is not the kanban source repo
- **THEN** every kanban skill and mod action reads and writes only `P/kanban.yaml` and
  `P/openspec/`, and no action needs a file under `P/libs/`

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
