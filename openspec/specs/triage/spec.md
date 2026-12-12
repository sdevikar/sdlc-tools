# triage Specification

## Purpose
Triage puts each new idea in a bin against the intent, so scope changes become visible decisions instead of drift.

## Requirements

### Requirement: Board entry

The skill SHALL write the idea to `.devflow/kanban.yaml` under `entries:`, with a kebab-case `id`, `lane: Not Started`, `status: idea`, the bin and, for `mvp`, the phase as block-list tags, and the reason in `notes`. The `priority` SHALL be the phase's position in the roadmap (1 for the first phase) for `mvp`, 50 for `nice-to-have`, and 99 for `out-of-scope`. It SHALL create the file when it is missing.

#### Scenario: No board yet

- **WHEN** the user triages an idea and `.devflow/kanban.yaml` is missing
- **THEN** the file exists with one entry, and kanban sync keeps that entry

#### Scenario: Second phase

- **WHEN** the user confirms `mvp` in the second phase of the roadmap
- **THEN** the entry has `priority: 2`

### Requirement: Existing card with no tags

When the board has an entry for the idea with no bin or phase tag, for example a card the kanban sync made from an OpenSpec change, the skill SHALL add the confirmed tags and the reason to that entry. It SHALL keep the entry's other fields and SHALL NOT add a second entry.

#### Scenario: Card from an OpenSpec change

- **WHEN** the board has `checkout-retry` with no tags and the user confirms `mvp` in `v1`
- **THEN** `checkout-retry` has the tags `mvp` and `v1`, and the board has one `checkout-retry` entry

### Requirement: Proposal name

After an `mvp` triage in a project with `openspec/`, the skill SHALL offer `/opsx:propose <id>` with the entry `id` as the change name, so the kanban sync keeps the card's tags.

#### Scenario: Offer a proposal

- **WHEN** the user confirms `mvp` for `checkout-retry` and `openspec/` exists
- **THEN** the reply offers `/opsx:propose checkout-retry`

### Requirement: Off-goal idea

When no line of a roadmap phase needs an idea, the skill SHALL propose `nice-to-have` at most. When a Constraints line of the roadmap rules the idea out, the skill SHALL propose `out-of-scope`.

#### Scenario: Idea serves no outcome

- **WHEN** no phase line needs the idea and no constraint rules it out
- **THEN** the skill proposes `nice-to-have` with no phase tag

#### Scenario: Constraint rules it out

- **WHEN** a Constraints line of the roadmap rules the idea out
- **THEN** the skill proposes `out-of-scope` with a reason that names that line

### Requirement: Proposed bin and phase

`/devflow:triage` SHALL propose one bin for each idea (`mvp`, `nice-to-have`, or `out-of-scope`) with a one-line reason that names a line of `.devflow/ROADMAP.md`. An idea is `mvp` when a phase line cannot be true without it. For `mvp`, the skill SHALL also propose the earliest phase that needs it. The user SHALL confirm the bin and phase before any write. With no roadmap, the skill SHALL offer `/devflow:roadmap` and stop.

#### Scenario: User changes the bin

- **WHEN** the skill proposes `mvp` and the user says `nice-to-have`
- **THEN** the entry gets the tag `nice-to-have` and no phase tag

#### Scenario: User changes the phase

- **WHEN** the skill proposes `mvp` in `v1` and the user says `v2`
- **THEN** the entry gets the tags `mvp` and `v2`

#### Scenario: No roadmap

- **WHEN** the user triages an idea and `.devflow/ROADMAP.md` is missing
- **THEN** the skill offers `/devflow:roadmap` and writes nothing
