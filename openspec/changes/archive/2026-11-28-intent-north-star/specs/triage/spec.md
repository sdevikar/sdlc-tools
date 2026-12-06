## REMOVED Requirements

### Requirement: New goal

**Reason**: The intent is the north star of the whole project. An idea that does not serve it must not get its own intent, because then nothing guards the scope.

**Migration**: The "Off-goal idea" requirement replaces it.

## ADDED Requirements

### Requirement: Off-goal idea

When an idea serves no Proposed outcome of an accepted intent, the skill SHALL propose `nice-to-have` at most. When a Constraints line rules the idea out, the skill SHALL propose `out-of-scope`. The skill SHALL NOT offer a new intent for the idea.

#### Scenario: Idea serves no outcome

- **WHEN** the idea matches no outcome of any accepted intent and no constraint rules it out
- **THEN** the skill proposes `nice-to-have` and does not offer `/devflow:intent`

#### Scenario: Constraint rules it out

- **WHEN** a Constraints line of an accepted intent rules the idea out
- **THEN** the skill proposes `out-of-scope` with a reason that names that line
