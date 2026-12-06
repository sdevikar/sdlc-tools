## Purpose

Next gives one recommendation for the next piece of work, ranked against the charter's finish line.

## ADDED Requirements

### Requirement: One recommendation

`/devflow:next` SHALL give one recommendation, the "Done means" line it moves, and one runner-up. It SHALL read the charter, the board, the open handoffs, the open OpenSpec changes, and git. It SHALL NOT start the work without the user's approval.

#### Scenario: Normal project

- **WHEN** the user runs `/devflow:next`
- **THEN** the reply names one item, the "Done means" line it moves, and one runner-up

### Requirement: Order

The order SHALL be: broken things first, then unblocked `mvp` items that check a "Done means" line, then the `mvp` item that unblocks the most others. `nice-to-have` items SHALL show only when no `mvp` item is open. `out-of-scope` items SHALL never show.

#### Scenario: Open mvp items

- **WHEN** the board has open `mvp` and `nice-to-have` items
- **THEN** neither the recommendation nor the runner-up is a `nice-to-have` item

### Requirement: Done

When every "Done means" line is checked, the skill SHALL say the project is done and offer `/devflow:charter` to set a new finish line.

#### Scenario: All checked

- **WHEN** every "Done means" checkbox in the charter is checked
- **THEN** the reply says the project is done
