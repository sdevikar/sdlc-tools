# next Specification

## Purpose
Next gives one recommendation for the next piece of work, ranked against the intent's finish line.

## Requirements

### Requirement: Order

The current phase SHALL be the first phase in the roadmap that has an `mvp` board item outside the Done and Archived lanes. The order SHALL be: broken things first, then unblocked `mvp` items of the current phase, then the `mvp` item of the current phase that unblocks the most others. `mvp` items of later phases and `nice-to-have` items SHALL show only when the current phase has no open item. `out-of-scope` items SHALL never show.

#### Scenario: Open mvp items

- **WHEN** the board has open `mvp` items tagged `v1` and `v2`, and open `nice-to-have` items
- **THEN** the recommendation and the runner-up are both `v1` items

### Requirement: Untagged mvp items

An `mvp` board item with no phase tag SHALL count in no phase. The skill SHALL name it in a warning and offer `devflow:triage`.

#### Scenario: mvp item with no phase tag

- **WHEN** an open `mvp` item has no phase tag
- **THEN** the reply warns about it by id, offers `devflow:triage`, and does not count it in the first phase

### Requirement: Phase status

The reply SHALL start with one line for each roadmap phase, built from the board's phase tags and lanes. Each card SHALL count once, in the first roadmap phase among its tags. Done SHALL mean the Done or Archived lane.

#### Scenario: One change in progress

- **WHEN** `v1` has six cards, none done, and `checkout-retry` is In Progress with status `6/8 tasks`
- **THEN** the reply starts with `v1: 0/6 done, 1 in progress (checkout-retry 6/8 tasks)`

### Requirement: Done

When no `mvp` board item of any phase is outside the Done and Archived lanes, the skill SHALL say the roadmap is done and offer `/devflow:roadmap` to add the next phase.

#### Scenario: All checked

- **WHEN** every `mvp` item of every phase is in the Done or Archived lane
- **THEN** the reply says the roadmap is done and offers `/devflow:roadmap`

### Requirement: Single recommendation

`/devflow:next` SHALL give one recommendation, the roadmap phase line it moves, and one runner-up. It SHALL read `.devflow/ROADMAP.md`, the board, the open handoffs, the open OpenSpec changes, and git. It SHALL NOT start the work without the user's approval. With no `.devflow/ROADMAP.md`, it SHALL offer `/devflow:roadmap` and stop.

#### Scenario: Normal project

- **WHEN** the user runs `/devflow:next`
- **THEN** the reply names one item, the phase line it moves, and one runner-up

#### Scenario: No roadmap

- **WHEN** `.devflow/ROADMAP.md` is missing
- **THEN** the reply offers `/devflow:roadmap` and recommends nothing
