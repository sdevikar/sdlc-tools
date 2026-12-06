## ADDED Requirements

### Requirement: Project scope

An intent SHALL be the north star of the whole project. Its Problem, Proposed outcome, and Constraints SHALL cover the project's goal, not one feature. `/devflow:triage` and `/devflow:next` SHALL judge every idea against it.

#### Scenario: New project

- **WHEN** the user runs `/devflow:intent` in a project with no `intent/` folder
- **THEN** the draft describes the goal of the whole project, and its outcomes are facts about the project

#### Scenario: Feature request

- **WHEN** the user runs `/devflow:intent add a dark mode` and an accepted intent exists
- **THEN** the skill offers `/devflow:triage` for the idea instead of a new intent
