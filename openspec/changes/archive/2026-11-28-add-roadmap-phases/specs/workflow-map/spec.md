## REMOVED Requirements

### Requirement: Session start output

**Reason**: It named the intent digest.
**Migration**: Replaced by Session start context.

### Requirement: Intent digest

**Reason**: devflow no longer reads `intent/`.
**Migration**: The roadmap digest replaces it.

## ADDED Requirements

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
