## Purpose

devflow keeps the project CLAUDE.md current, so the lessons from reviews and the commands that verify work reach every later session.

## ADDED Requirements

### Requirement: Verification block

`/devflow:setup` SHALL check the project `CLAUDE.md` for a `## Verifying your work` section. If it is missing, setup SHALL draft one with each build, test, and lint command and its healthy output, plus the rule to run them before a task is reported done. It SHALL write the section only after the user approves.

#### Scenario: Missing block

- **WHEN** setup runs in a repo whose `CLAUDE.md` has no `## Verifying your work` section
- **THEN** setup shows a draft section and writes it only after the user says yes

### Requirement: Mistake twice

When a verified finding repeats a mistake that an earlier review report or commit message already records, the review report SHALL offer one `CLAUDE.md` line that prevents it. The skill SHALL add the line only after the user approves.

#### Scenario: Second time

- **WHEN** a finding about a missing timeout matches a row in an earlier review report
- **THEN** the report offers a `CLAUDE.md` rule about timeouts

### Requirement: Stale CLAUDE.md

The review loop SHALL flag each `CLAUDE.md` line that the change under review makes wrong, and offer the corrected line.

#### Scenario: Renamed command

- **WHEN** the change renames `make test` to `make check` and `CLAUDE.md` still says `make test`
- **THEN** the report flags that line and offers `make check`
