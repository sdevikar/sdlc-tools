## Purpose

The charter fixes the project's finish line, so ideas and recommendations have something to measure against.

## ADDED Requirements

### Requirement: Charter file

`/devflow:charter` SHALL write `.devflow/charter.md` with the `## ` headings Goal, Done means, Process, Out of scope, Parking lot, Rejected, and Changes, in that order. "Done means" SHALL hold 3 to 5 checkbox lines that a reader can check true or false.

#### Scenario: First run

- **WHEN** the user runs `/devflow:charter` in a project with no charter
- **THEN** the skill interviews the user and writes the file with all seven headings

### Requirement: Changes log

Each edit to Goal, Done means, or Out of scope SHALL add one dated line with the reason under Changes. The skill SHALL write no edit without the user's approval.

#### Scenario: Finish line moves

- **WHEN** the user drops a "Done means" line
- **THEN** the Changes section gets a line with the date, the dropped line, and the user's reason
