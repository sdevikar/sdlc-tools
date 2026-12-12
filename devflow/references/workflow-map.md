# devflow workflow map

devflow prints this map at each session start. The map says when to use each skill. The skills say how.

## Files

Keep working files in `<worktree_root>/.devflow/`, not in `docs/`. Git tracks only `kanban.yaml` and `ROADMAP.md` there. `ROADMAP.md` holds the project goal, constraints, and phases. If a subfolder is missing, create it. If the project's `CLAUDE.md` names another location for a kind of file, use that location.

| Kind | Folder |
|---|---|
| Handoffs | `.devflow/handoffs/` |
| Plans and design specs, including superpowers plans and specs (not `docs/superpowers/`) | `.devflow/plans/` |
| Review reports | `.devflow/reviews/` |
| Research notes | `.devflow/research/` |
| Analysis and root-cause notes | `.devflow/analysis/` |
| PDFs, diagrams, images, and other binary files | `.devflow/artifacts/` |

## When to use what

| Moment | Use |
|---|---|
| The user brings a new idea or feature request | `devflow:triage`, before any design work |
| The user asks what to do next, or an item is done | `devflow:next` |
| Design a feature or a change in behavior | `superpowers:brainstorming`, then `superpowers:writing-plans` |
| `openspec/` exists, or `CLAUDE.md` names OpenSpec | `devflow:triage` first, then `/opsx:propose <card id>` with the card `id` as the change name, `/opsx:apply`, `/opsx:archive`, then `kanban:kanban-sync` |
| Write code | `devflow:atomic-commits`, with `ponytail` for the smallest change |
| A bug, a test failure, or unexpected behavior | `superpowers:systematic-debugging` |
| Before any reply that asks the user to decide, confirm, or answer, including a status report that ends with a decision or question (bad: "Decision for you: do you want X?" alone; good: report, then a brief with What this is, Ask, Recommendation) | `devflow:answer-with-context` |
| Revise a plan, spec, design, proposal, or README | `devflow:rewriting-documents` |
| Before a push | `devflow:self-review` |
| Reviewer comments on a PR | `devflow:address-pr-comments` |
| A devflow checkpoint asks, or the user stops | `devflow:handoff` |
| The session starts with a handoff pointer | `devflow:pickup` |
| The project has no roadmap, or its goal, a constraint, or a phase must change | `devflow:roadmap` |

## Rules

- Follow `CLAUDE.md` and the Constraints in `.devflow/ROADMAP.md`.
- Never block the user over scope. Triage and next recommend; the user decides.
- Never commit or push without the user's approval.
