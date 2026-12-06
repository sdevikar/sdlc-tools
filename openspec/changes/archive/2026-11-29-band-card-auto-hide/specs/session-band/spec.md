## MODIFIED Requirements

### Requirement: Card at session start

When the session starts and an open handoff matches the branch, the band above the prompt SHALL show a card with a background color and a border. The card SHALL be only as wide as its text, not the full width of the terminal. The card SHALL hold the same lines as the text pointer: "Last session", "Next", and the handoff path with `/devflow:pickup`.

#### Scenario: Open handoff exists

- **WHEN** the session starts and an open handoff matches the branch
- **THEN** the band shows a card with the pointer lines and a Hide button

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
