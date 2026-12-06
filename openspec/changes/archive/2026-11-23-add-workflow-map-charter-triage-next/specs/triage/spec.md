## Purpose

Triage puts each new idea in a bin against the charter, so scope changes become visible decisions instead of drift.

## ADDED Requirements

### Requirement: Proposed bin

`/devflow:triage` SHALL propose one bin for each idea: `mvp`, `nice-to-have`, or `out-of-scope`, with a one-line reason tied to the charter. The user SHALL confirm or change the bin before the skill writes anything.

#### Scenario: User changes the bin

- **WHEN** the skill proposes `mvp` and the user says `nice-to-have`
- **THEN** the entry gets the tag `nice-to-have`

### Requirement: Board entry

The skill SHALL write the idea to `.devflow/kanban.yaml` under `entries:`, with a kebab-case `id`, `lane: Not Started`, `status: idea`, the bin as a block-list tag, and the reason in `notes`. It SHALL create the file when it is missing.

#### Scenario: No board yet

- **WHEN** the user triages an idea and `.devflow/kanban.yaml` is missing
- **THEN** the file exists with one entry, and kanban sync keeps that entry

### Requirement: Out-of-scope ideas

An `out-of-scope` idea SHALL also get one line under the charter's Rejected section, with the reason.

#### Scenario: Rejected idea

- **WHEN** the user confirms `out-of-scope`
- **THEN** the charter's Rejected section gets the idea and the reason
