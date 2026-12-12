# claude-mod-new-change-sync Specification

## Purpose

Keeps the kanban board current by detecting new OpenSpec changes that have a written proposal and adding their board entries automatically, with no user action required.

## Requirements

### Requirement: Mod polls changes folder mtime
The mod SHALL check `openspec/changes/` mtime on the same 5-second timer used by kanban-24.

#### Scenario: Timer fires, changes folder mtime unchanged and no skipped folders pending
- **WHEN** 5 seconds elapse, the changes folder mtime is unchanged, no `tasks.md` mtime changed, and no folders are in the skipped set
- **THEN** the mod takes no action for new-change-sync

#### Scenario: Timer fires, a tasks.md mtime changed
- **WHEN** the mtime of any `openspec/changes/<name>/tasks.md` differs from its stored baseline, for example after a task is ticked
- **THEN** the mod updates that baseline and runs a full sync, so the card's lane and status follow the ticks within one tick

#### Scenario: Timer fires, changes folder mtime changed
- **WHEN** the changes folder mtime differs from the stored baseline
- **THEN** the mod updates the baseline and triggers the missing-change scan

#### Scenario: Timer fires, skipped folders exist
- **WHEN** the skipped set is non-empty (folders awaiting a proposal.md)
- **THEN** the mod checks each skipped folder for a proposal.md even if the changes folder mtime is unchanged

### Requirement: Mod identifies missing board entries
The mod SHALL compare change folders in `openspec/changes/` with `kanban.yaml` at the project root to find changes that have a `proposal.md` but no board entry.

#### Scenario: Change folder with proposal.md and no board entry
- **WHEN** a folder in `openspec/changes/` has a `proposal.md` and has no kanban entry
- **THEN** it is missing and the mod will run new-sync

#### Scenario: Change folder with no proposal.md
- **WHEN** a folder in `openspec/changes/` has no `proposal.md`
- **THEN** it is added to the skipped set and no entry is added on this tick

#### Scenario: Change folder already has board entry
- **WHEN** a folder in `openspec/changes/` already has a kanban entry regardless of lane
- **THEN** it is not missing; new-sync does not add or change it

### Requirement: Mod retries skipped folders each tick
When a folder is in the skipped set, the mod SHALL re-check it on every subsequent tick.

#### Scenario: proposal.md appears after initial skip
- **WHEN** a folder was in the skipped set and `proposal.md` is written before the next tick
- **THEN** the mod adds the board entry on the next tick and removes the folder from the skipped set

### Requirement: Mod runs new-sync CLI on missing changes
When missing changes are found, the mod SHALL run its inline sync against the project at the session working directory. The mod SHALL NOT start an external process that needs files under the project's `libs/` directory.

#### Scenario: Missing changes found
- **WHEN** one or more missing changes are identified
- **THEN** the mod adds their board entries and re-renders the pane if it is open

#### Scenario: Project has no libs/kanban-core
- **WHEN** missing changes are found in a project that has no `libs/kanban-core/` directory
- **THEN** the mod adds the entries and shows no error toast

#### Scenario: new-sync exits non-zero
- **WHEN** the inline sync returns an error
- **THEN** the mod shows one toast with the error message
