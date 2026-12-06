# rewriting-documents Specification

## Purpose
Makes each revision of a plan, spec, design, proposal, or README a fresh, self-contained document that a new session or agent can read with no other context.

## Requirements

### Requirement: Whole-file rewrite

When the user asks to revise a plan, spec, design, proposal, or README, `devflow:rewriting-documents` SHALL write the whole document with one Write. The document SHALL describe only the current intended state.

#### Scenario: Decisions from a Q&A

- **WHEN** the user asks to fold three Q&A decisions into a plan
- **THEN** the plan is written once, whole, and each section that a decision touches states the new value

#### Scenario: No references to the past

- **WHEN** the revised document is written
- **THEN** it names no earlier version, no date of a discussion, no question number, and no prompt the reader cannot see

### Requirement: Record and summary outside the document

The decision record SHALL go to the handoff or to `<doc>-decisions.md`. The list of changes SHALL go in the chat reply, not in the document.

#### Scenario: User asks for a record of decisions

- **WHEN** the user asks to keep a record of the decisions
- **THEN** the record is written to the handoff or `<doc>-decisions.md`, and the document holds no dates of decisions

### Requirement: Self-contained check

Before replying, the skill SHALL run the history grep on the document. When a new session or agent will read the document, the skill SHALL give only the file to a fresh subagent and fix each sentence the subagent cannot understand.

#### Scenario: Grep hit

- **WHEN** the grep finds "Confirmed 2026-12-02" as a fact's source
- **THEN** the source becomes the evidence, or "Project owner"

### Requirement: Logs keep their history

The skill SHALL NOT apply to handoffs, changelogs, or decision logs.

#### Scenario: Handoff update

- **WHEN** the user asks to update a handoff
- **THEN** `devflow:handoff` runs and this skill does not
