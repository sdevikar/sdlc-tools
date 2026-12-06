## MODIFIED Requirements

### Requirement: One recommendation

`/devflow:next` SHALL give one recommendation, the intent outcome it moves, and one runner-up. It SHALL read the files in `intent/`, the board, the open handoffs, the open OpenSpec changes, and git. A draft intent that waits for review SHALL count as a blocking item. It SHALL NOT start the work without the user's approval.

#### Scenario: Normal project

- **WHEN** the user runs `/devflow:next`
- **THEN** the reply names one item, the intent outcome it moves, and one runner-up

#### Scenario: Draft waits for review

- **WHEN** a file in `intent/` has `Status: draft.`
- **THEN** the recommendation is to review that intent

### Requirement: Done

When every outcome of every accepted intent is checked, the skill SHALL say the work is done and offer `/devflow:intent` to mark those intents done and capture the next one. With no accepted intent, it SHALL offer `/devflow:intent` and stop.

#### Scenario: All checked

- **WHEN** every Proposed outcome checkbox in every accepted intent is checked
- **THEN** the reply says the work is done and offers `/devflow:intent`
