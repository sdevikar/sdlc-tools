## MODIFIED Requirements

### Requirement: Session start output

On SessionStart (startup, clear, resume, compact), the plugin SHALL print, as `additionalContext`, the workflow map, then the intent digest, then the handoff pointer. It SHALL print nothing when the git root has no `.devflow/` folder.

#### Scenario: Set-up project with a charter and a handoff

- **WHEN** a session starts in a project with an accepted intent in `intent/` and an open handoff for the branch
- **THEN** the context holds the map, the intent digest, and the handoff pointer, in that order

#### Scenario: Project without setup

- **WHEN** a session starts in a git repo with no `.devflow/` folder
- **THEN** the hook prints nothing and exits 0

## REMOVED Requirements

### Requirement: Charter digest

**Reason**: The intent digest replaces it.

**Migration**: None.

## ADDED Requirements

### Requirement: Intent digest

For each accepted intent, at most 3 in `<id>` order, the digest SHALL print the title, the path, and the Proposed outcome and Constraints bodies, each cut to 8 lines. It SHALL name the draft intents in one line. With no accepted or draft intent, it SHALL print one line that tells the agent to offer `/devflow:intent` once.

#### Scenario: No intent

- **WHEN** `intent/` is missing
- **THEN** the digest is one line that names `/devflow:intent`

#### Scenario: Draft only

- **WHEN** the only intent has `Status: draft.`
- **THEN** the digest names it as waiting for review and prints none of its sections
