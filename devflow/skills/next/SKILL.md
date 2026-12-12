---
name: next
description: >
  Recommends the one next piece of work and one runner-up, ranked by the
  phases in .devflow/ROADMAP.md. Reads the roadmap, the kanban board, open handoffs, open OpenSpec changes, and git.
  Use when the user asks what to do next, finishes an item, or starts a session with no plan.
---

## What this skill does

Gives one recommendation, the reason it moves the finish line, and one
runner-up. It recommends; the user decides. It starts no work without
approval.

---

## Step 1 — Collect the facts

| Fact | Source |
|---|---|
| Goal, Constraints, and phases in ship order | `<project_root>/.devflow/ROADMAP.md`; each phase is a `### <tag>: <name>` heading |
| Ideas, bins, and phases | the board at `KANBAN_BOARD`, else `.devflow/kanban.yaml`; the bin is the `mvp`, `nice-to-have`, or `out-of-scope` tag, and the phase is a tag such as `v1` |
| Open handoffs | `.devflow/handoffs/*.md` with `status` not `done`; their open questions and next steps |
| Open OpenSpec changes | `openspec list`, if `openspec/` exists |
| Recent work | `git log --oneline -15` and `git status --short` |

If the roadmap is missing, offer `/devflow:roadmap` and stop. A ranking
needs a finish line.

The current phase is the first phase in the roadmap that has an `mvp` item
outside the Done and Archived lanes. An `mvp` item with no phase tag is in no
phase. Name it in a warning, and offer `devflow:triage` to tag it. If no phase
has such an item, say the roadmap is done. Offer `/devflow:roadmap` to add the
next phase, and stop.

## Step 2 — Rank

Take the first rule that gives a candidate:

1. **Broken things** — a failing test or build you know of, or a handoff
   open question that blocks other work.
2. **Unblocked `mvp` items of the current phase.** Prefer work already in
   progress: an open handoff or an OpenSpec change with tasks.
3. **The `mvp` item of the current phase that unblocks the most** other items.

Show later phases and `nice-to-have` items only when the current phase has
no open item. Never show
`out-of-scope` items. An item with no bin is not ranked; offer
`devflow:triage` for it.

## Step 3 — Report

Start with one status line for each roadmap phase. Count each card once, in
the first roadmap phase among its tags. Done means the Done or Archived lane.
List the In Progress cards with their board `status`.

```text
v1: 0/6 done, 1 in progress (checkout-retry 6/8 tasks)
v2: 0/2 done
Warning: no phase tag on <id>. Offer devflow:triage.   (only if any)
Next: <item>. It moves "<phase line>" of <phase>.
Why first: <one line>.
Runner-up: <item>. <one line>.
```

If the top item has an open handoff for its branch, offer `devflow:pickup`.
If it is an OpenSpec change with open tasks, offer `/opsx:apply <id>`. Run
either one only after the user agrees.

## Constraints

- One recommendation. Do not list the whole board.
- Never edit the roadmap, the board, or a handoff.
