## MODIFIED Requirements

### Requirement: What the user sees

The hook SHALL print no `systemMessage`. The session band shows the pointer to the user instead. With `--band`, the script SHALL print only the pointer lines as plain text, for the band.

#### Scenario: No handoff

- **WHEN** a set-up project has no open handoff for the branch
- **THEN** the output has `additionalContext` and no `systemMessage`

#### Scenario: Open handoff

- **WHEN** a set-up project has an open handoff for the branch
- **THEN** the output has `additionalContext` and no `systemMessage`
- **AND** `--band` prints the pointer lines that end `additionalContext`
