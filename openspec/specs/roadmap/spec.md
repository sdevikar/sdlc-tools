# roadmap Specification

## Purpose
The roadmap file holds the project's one goal, its constraints, and its phases, so triage and next judge every idea against the same finish line.

## Requirements

### Requirement: Roadmap file and format

`/devflow:roadmap` SHALL write one file per project, `.devflow/ROADMAP.md`. The file SHALL start with `# Roadmap: <project>`, then the `## ` headings Goal, Constraints, and Phases, in that order. Under Phases, each phase SHALL be a `### <tag>: <name>` heading, where `<tag>` is a short kebab-case board tag such as `v1`, followed by at least one bullet that a reader can check true or false. Phases SHALL appear in ship order.

#### Scenario: First roadmap

- **WHEN** the user runs `/devflow:roadmap` in a project with no `.devflow/ROADMAP.md`
- **THEN** the skill writes `.devflow/ROADMAP.md` with the title line, the three headings, and at least one phase

#### Scenario: Vague phase line

- **WHEN** the user offers "works well" as a line of a phase
- **THEN** the skill asks for a fact that a reader can check

### Requirement: Definitions only

The roadmap SHALL hold no status: no checkboxes, no dates, no status line, and no list of board items. Which phase an item belongs to SHALL live in its board tag. Whether a phase is done SHALL follow from the board.

#### Scenario: Phase finishes

- **WHEN** every board item tagged `v1` reaches the Done or Archived lane
- **THEN** `.devflow/ROADMAP.md` is unchanged

### Requirement: Interview before writing

Before it writes a new roadmap, the skill SHALL ask, one question at a time and with a draft answer, about the goal, the constraints, and the phases. On a change, it SHALL ask only about the sections the user wants to change, and for the reason.

#### Scenario: Drafts from the repo

- **WHEN** the user runs `/devflow:roadmap` and the repo has a `README.md`
- **THEN** the first question shows a draft Goal based on the README

### Requirement: CLAUDE.md pointer

After the skill writes the roadmap, if the project `CLAUDE.md` has no line that names `.devflow/ROADMAP.md`, the skill SHALL ask to add one plain line that names the file. It SHALL NOT add an `@` import. It SHALL add the line only if the user says yes.

#### Scenario: No pointer yet

- **WHEN** the roadmap is written and `CLAUDE.md` does not name `.devflow/ROADMAP.md`
- **THEN** the skill asks to add a plain pointer line, and the line has no `@`

### Requirement: No commit

The skill SHALL never commit. It SHALL offer a commit whose message names the change and, for a change to an existing roadmap, the user's reason.

#### Scenario: Phase dropped

- **WHEN** the user drops phase `v3`
- **THEN** the skill edits the file and offers a commit whose message holds the user's reason
