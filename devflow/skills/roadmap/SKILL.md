---
name: roadmap
description: >
  Writes or changes the project roadmap at .devflow/ROADMAP.md: the one goal,
  the constraints, and the phases (v1, v2, ...) with checkable lines. It holds
  definitions only; the board holds status. devflow:triage and devflow:next
  judge every idea against it. Use when a project has no roadmap, when the
  goal, a constraint, or a phase must change, or when devflow:next reports
  that the roadmap is done.
argument-hint: "[what to add or change]"
---

## What this skill does

Captures the project's finish line in the user's own words. A project has one
roadmap. Git tracks the file. The session start hook prints its Goal, its
Constraints, and the phase names. The request: $ARGUMENTS

---

## Step 1 — Read what exists

Read `<project_root>/.devflow/ROADMAP.md`, the project `README.md`, and
`CLAUDE.md`. If the roadmap exists, this run changes it: ask which section
changes and why, then skip to Step 3.

## Step 2 — Interview

Ask one question at a time. Give your draft answer with each question, so the
user corrects a draft instead of writing from nothing:

1. **Goal** — what the project is for, in one or two sentences. Draft it from
   the README.
2. **Constraints** — what the project must not do or change, and what is out
   of scope.
3. **Phases** — the ship order. For each phase, a short tag (`v1`), a name,
   and at least one line that a reader can check true or false. Push back on
   vague lines such as "works well".

Keep the user's words.

## Step 3 — Write the file

Show the full file and ask: **Write `.devflow/ROADMAP.md`?** Write it only
after the user says yes. Use this format, because the session start hook and
the other skills read the `## ` and `### ` headings:

```markdown
# Roadmap: <project>

## Goal

<one or two sentences>

## Constraints

- <what the project must not do>

## Phases

### v1: <name>

- <checkable line>

### v2: <name>

- <checkable line>
```

Put no status in the file: no checkboxes, no dates, no item lists. The board
tags (`v1`) say which phase an item is in, and the board lanes say when a
phase is done.

## Step 4 — Pointer and commit

If the project `CLAUDE.md` has no line that names `.devflow/ROADMAP.md`, ask
to add this one plain line. Do not use an `@` import.

```markdown
The project goal, constraints, and phases are in `.devflow/ROADMAP.md`.
```

Then offer a commit. Use `roadmap: <add|change> <what>` as the subject, and
the user's reason as the body for a change. If the `.devflow/.gitignore` has
no `!ROADMAP.md` line, git ignores the file; offer `/devflow:setup` to fix it.

## Constraints

- Never commit. The user approves each commit.
- Keep the file under about 40 lines. Detail belongs in the OpenSpec change.
