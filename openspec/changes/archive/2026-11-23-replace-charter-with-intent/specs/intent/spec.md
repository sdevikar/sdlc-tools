## Purpose

The intent file records what the user wants, why, and under which constraints, in the format of Anthropic's AI-native SDLC playbook, so later stages and devflow skills can read it.

## ADDED Requirements

### Requirement: Intent home and template

`/devflow:intent` SHALL write `intent/<id>/intent.md` at the project root, where `<id>` is kebab-case. The file SHALL start with `# Intent: <title>` and a line `Author: <name>. Status: <status>.`, then the `## ` headings Problem, Proposed outcome, Affected users and systems, Constraints, and Open questions, in that order.

#### Scenario: First intent

- **WHEN** the user runs `/devflow:intent` in a project with no `intent/` folder
- **THEN** the skill writes `intent/<id>/intent.md` with the title line, the author and status line, and all five headings

### Requirement: Checkable outcomes

Proposed outcome SHALL hold at least two checkbox lines. Each line SHALL be a fact that a reader can check true or false. The skill SHALL check a box only when the user confirms the fact.

#### Scenario: Vague outcome

- **WHEN** the user offers "it works well" as an outcome
- **THEN** the skill asks for a fact that a reader can check

### Requirement: Status

The status SHALL be one of `draft`, `accepted`, `done`, or `rejected`. A new file SHALL start as `draft`. The skill SHALL set `accepted` only after the user reviews the file and approves it, `done` only after the user confirms every outcome, and `rejected` with the user's reason after the word.

#### Scenario: User accepts

- **WHEN** the user approves a draft intent
- **THEN** the status line reads `Status: accepted.` and the skill offers a commit

### Requirement: Brainstorm before writing

Before it writes a new intent, the skill SHALL ask, one question at a time and with a draft answer, about the problem in the user's words, who and what is affected, what better looks like, the constraints, and the open questions.

#### Scenario: Idea in the arguments

- **WHEN** the user runs `/devflow:intent add a dark mode`
- **THEN** the skill drafts answers from the idea and asks the user to correct them before it writes the file

### Requirement: No commit

The skill SHALL never commit. It SHALL offer a commit with a message that names the intent and, for a change to an accepted intent, the user's reason.

#### Scenario: Outcome changes

- **WHEN** the user drops an outcome from an accepted intent
- **THEN** the skill edits the file and offers a commit whose message holds the user's reason
