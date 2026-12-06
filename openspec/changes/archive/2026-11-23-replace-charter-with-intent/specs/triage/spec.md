## MODIFIED Requirements

### Requirement: Proposed bin

`/devflow:triage` SHALL propose one bin for each idea: `mvp`, `nice-to-have`, or `out-of-scope`, with a one-line reason that names an accepted intent and its outcome or constraint. The user SHALL confirm or change the bin before the skill writes anything. With no accepted intent, the skill SHALL offer `/devflow:intent` and stop.

#### Scenario: User changes the bin

- **WHEN** the skill proposes `mvp` and the user says `nice-to-have`
- **THEN** the entry gets the tag `nice-to-have`

#### Scenario: No accepted intent

- **WHEN** the user triages an idea and no file in `intent/` has `Status: accepted.`
- **THEN** the skill offers `/devflow:intent` and writes nothing

## REMOVED Requirements

### Requirement: Out-of-scope ideas

**Reason**: The charter is gone. The board entry with the `out-of-scope` tag already records the idea and its reason.

**Migration**: None.

## ADDED Requirements

### Requirement: New goal

When an idea serves none of the accepted intents, the skill SHALL say so and offer `/devflow:intent <id>` to capture it as its own intent.

#### Scenario: Unrelated idea

- **WHEN** the idea matches no outcome of any accepted intent and no constraint rules it out
- **THEN** the reply offers `/devflow:intent <id>`
