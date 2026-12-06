# session-band Specification

## Purpose
Shows the session pointer to the open handoff as a card above the prompt, so the person sees where the last session stopped.

## Requirements

### Requirement: Card at session start

When the session starts and an open handoff matches the branch, the band above the prompt SHALL show a card with a background color and a border. The card SHALL be only as wide as its text, not the full width of the terminal. The card SHALL hold the same lines as the text pointer: "Last session", "Next", and the handoff path with `/devflow:pickup`.

#### Scenario: Open handoff exists

- **WHEN** the session starts and an open handoff matches the branch
- **THEN** the band shows a card with the pointer lines and a Hide button

### Requirement: No card without a handoff

The band SHALL show nothing of its own when no open handoff matches the branch, when the project has no `.devflow/` folder, or when a survey holds the band.

#### Scenario: No open handoff

- **WHEN** the session starts and no open handoff matches the branch
- **THEN** the band shows nothing from devflow

#### Scenario: Survey holds the band

- **WHEN** a survey holds the band
- **THEN** the card gives way to the survey

### Requirement: Hide the card

The card SHALL hide when the person presses Hide, or when the person submits the first prompt. A typed `/devflow:pickup` counts as a prompt. It SHALL stay hidden for the rest of the session.

#### Scenario: Person presses Hide

- **WHEN** the person presses the Hide button
- **THEN** the card is gone

#### Scenario: Person submits a prompt

- **WHEN** the person submits a prompt
- **THEN** the card is gone

#### Scenario: Pickup runs

- **WHEN** the person types `/devflow:pickup`
- **THEN** the card is gone

### Requirement: Text pointer unchanged

The card SHALL NOT change the text pointer that the SessionStart hook gives Claude.

#### Scenario: Claude reads the pointer

- **WHEN** the session starts with an open handoff
- **THEN** Claude receives the same pointer text as before the card existed
