---
name: triage
description: >
  Puts a new idea in a bin against .devflow/ROADMAP.md: mvp (with a phase
  such as v1), nice-to-have, or out-of-scope, with a one-line reason. The user
  confirms the bin and phase. Then writes the idea to .devflow/kanban.yaml. Use when the user brings a new
  idea, feature request, or "we should also..." before any design work.
argument-hint: "<the idea>"
---

## What this skill does

Makes each scope change a visible decision. It proposes a bin; the user
decides. It never blocks the user from working on any idea. The idea:
$ARGUMENTS

---

## Step 1 — Read the roadmap and the board

Read `<project_root>/.devflow/ROADMAP.md`. If it is missing, tell the user
that triage needs a finish line, and offer `/devflow:roadmap`. Stop there.

Read the board at the path in the `KANBAN_BOARD` environment variable, else
`.devflow/kanban.yaml`. If an entry already covers the idea, show it and ask
if the user wants to change it. An entry with no bin or phase tag, such as a
card the kanban sync made from an OpenSpec change, is not triaged yet. Triage
it, and in Step 3 add the tags to that entry.

## Step 2 — Propose a bin and a phase

| Bin | When |
|---|---|
| `mvp` | A line of a roadmap phase cannot be true without it. |
| `nice-to-have` | It helps, but every phase line can be true without it. |
| `out-of-scope` | A Constraints line of the roadmap rules it out. |

For `mvp`, also propose the tag of the earliest phase that needs it, such as
`v1`. Give the bin, the phase, and a one-line reason that names the roadmap
line. Example: "`mvp` in `v1`: "Checkout retries a failed card" needs it."
Ask the user to confirm or change the bin and the phase.

An idea that no phase line needs is `nice-to-have` at most. If a Constraints
line rules it out, it is `out-of-scope`. To make it `mvp`, the user changes
the roadmap first with `/devflow:roadmap`.

## Step 3 — Write the entry

After the user confirms, add one entry to the board. If an entry for the idea
already exists, add the `tags` and `notes` to it instead, and keep its other
fields. Do not create a second entry. If the board file is
missing, create it with `entries:` as the top key. Keep every other entry as
it is. Use this form, with tags as a block list, because the kanban pane
parses only that form:

```yaml
  - id: <kebab-case name, usable as an OpenSpec change name>
    title: <short title>
    lane: Not Started
    priority: <mvp: the phase position, 1 for the first phase; 50 for nice-to-have; 99 for out-of-scope>
    specPath: ""
    summary: <one sentence>
    status: idea
    createdAt: <YYYY-MM-DD>
    updatedAt: <YYYY-MM-DD>
    tags:
      - <bin>
      - <phase tag, for mvp only>
    notes: <the reason>
```

## Step 4 — Report

Say the bin, the phase, and the board path in one line. If the bin is `mvp` and
`openspec/` exists, offer `/opsx:propose <id>`. Use the entry `id` as the
change name. The kanban sync matches a change to a card by that name, so the
card keeps its tags.

## Constraints

- Never refuse or delay work on an idea because of its bin.
- Never commit.
- Write nothing before the user confirms the bin and the phase.
- Never edit the roadmap.
