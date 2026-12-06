# Design

## Context

See proposal.md for the motivation. Four skills (`intent`, `triage`, `next`, `setup`) and the SessionStart hook (`scripts/session_start.py`) read `intent/*/intent.md` today. The hook already has a `sections()` parser for `## ` headings. The board tags entries with a block list.

## Goals / Non-Goals

**Goals:**
- One file holds the Goal, Constraints, and Phases. Every devflow reader uses it.
- Phases are board tags (`v1`), so the board stays the only status store.

**Non-Goals:**
- No status, checkboxes, or progress in `ROADMAP.md`.
- No `@` import into `CLAUDE.md`. The session digest already puts the Goal and Constraints in context.
- No AI batch triage, question limits, override nudges, or "creep" report.

## Decisions

| Decision | Reason | Alternative |
|---|---|---|
| `.devflow/ROADMAP.md`, tracked through `!ROADMAP.md` in `.devflow/.gitignore`. | devflow owns the folder. One file per project. | Root `roadmap.md`: one more root file; root `intent.md` plus `roadmap.md`: two files for one idea. |
| Phase headings are `### v1: <name>` under `## Phases`. The hook prints `Phases: v1: Core, v2: Polish.` | One regex on `### ` lines. Phase lines stay in the file, out of the context. | Print every phase line: grows each session. |
| The current phase is the first phase with an open `mvp` item. | Derived from the board. The file never needs an update when work ends. | A `current:` key in the file: it is status, and it goes stale. |
| `mvp` priority is the phase position (1, 2, ...). | Board sort then follows the shipping order with no new field. | A new `phase` field: kanban sync does not know it. |
| Replace `intent` requirements with REMOVED, and rename requirements whose scenarios lose meaning. | OpenSpec archive refuses a MODIFIED block that drops scenarios. | Keep stale scenarios: the specs would lie. |

## Risks / Trade-offs

- [Existing projects keep `intent/` folders] → devflow ignores them. Setup's upgrade step offers `/devflow:roadmap`.
- [The `.devflow/.gitignore` of an older project lacks `!ROADMAP.md`] → Setup's upgrade step asks to add the line.
- [Board items with no phase tag] → `next` treats an `mvp` item with no phase tag as part of the first phase.

## Migration Plan

1. Run `/devflow:setup` after the update. Approve the `!ROADMAP.md` line.
2. Run `/devflow:roadmap`. Copy any goal from an old `intent.md`, then delete `intent/`.
3. Rollback: install plugin 0.8.0.
