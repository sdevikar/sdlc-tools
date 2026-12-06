## Purpose

The artifact chain keeps the spec and the plan of each intent next to the intent and in git, so a later session or a reviewer can check the diff against what was planned.

## ADDED Requirements

### Requirement: Plan home

When the user approves an implementation plan for an accepted intent, devflow SHALL write it to `intent/<id>/plan.md`. A plan that serves no intent SHALL go to `.devflow/plans/`. The plan SHALL name the files that change, the order of the work, and the tests that prove it.

#### Scenario: Plan for an intent

- **WHEN** the user approves a plan for the intent `checkout-retry`
- **THEN** the plan is in `intent/checkout-retry/plan.md` and is not ignored by git

### Requirement: Spec home

With no `openspec/` folder, the approved design for an intent SHALL go to `intent/<id>/spec.md`. With OpenSpec, the change `openspec/changes/<id>/` SHALL be the spec, and `plan.md` SHALL name its path.

#### Scenario: Project without OpenSpec

- **WHEN** brainstorming ends with an approved design for `checkout-retry` and `openspec/` is missing
- **THEN** the design is in `intent/checkout-retry/spec.md`

### Requirement: Plan stays in step

When a commit departs from `intent/<id>/plan.md`, `atomic-commits` SHALL update `plan.md` in the same commit and say what changed.

#### Scenario: Extra file

- **WHEN** a commit for `checkout-retry` changes a file that the plan does not name
- **THEN** the same commit adds that file to `plan.md`
