# Design

## Context

`scripts/session_start.py` reads `.devflow/charter.md` by `## ` heading and prints four sections. `triage` and `next` read the same file. The playbook names the intent home (`intent/` in the product repo), the template headings, and the review-then-commit acceptance. It does not define a status field or checkboxes.

## Goals / Non-Goals

**Goals:**
- Keep the template headings exactly as the playbook shows them, so a playbook reader recognizes the file.
- Keep the finish line that `next` measures: checkable outcomes.

**Non-Goals:**
- No readiness score, schema, or frontmatter. The playbook has none.
- No automatic trigger from an accepted intent to a spec pass. The playbook puts that in CI; devflow offers the next skill instead.

## Decisions

- **One folder per intent, `intent/<id>/intent.md`.** The playbook's `intent/` folder is "the simplest home" for one product. A folder per intent leaves room for the later `spec.md` and `plan.md` next to it. The `<id>` matches the kanban entry and the OpenSpec change name. Alternative: one root `intent.md` for the whole project. Rejected: the playbook writes one intent per idea.
- **Status on the author line.** The playbook example has `Author: J. Ortiz (claims operations). Status: draft.` devflow reads the status from that line instead of adding frontmatter. Values: `draft`, `accepted`, `done`, `rejected`.
- **Outcomes as checkboxes.** The only change to the template. `next` needs a done test, and a checkbox is the smallest one.
- **Digest shows accepted intents only, at most 3.** Drafts are named in one line, because the user still has to review them. Done and rejected intents are not shown. Problem and Open questions stay out of the digest; outcomes and constraints are what steer the work.
- **Process moves to `CLAUDE.md`.** The playbook keeps commands, conventions, and the verification block in `CLAUDE.md`, which Claude Code already loads. The digest no longer needs a Process section.
- **Rejected intents keep their file.** `Status: rejected: <reason>.` stops the agent from proposing the same idea again, the job of the old Rejected section.

## Risks / Trade-offs

- [A project with many accepted intents sees only 3 in the digest] → The digest says how many more exist; `next` reads all of them.
- [An existing `.devflow/charter.md` stops showing in the digest] → Setup and `/devflow:intent` offer to convert it.
- [The status is free text on one line] → The parser accepts `Status: <word>` anywhere on the line, case-insensitive, and treats any other value as draft.

## Migration Plan

1. Ship the plugin update.
2. In each project, run `/devflow:intent`. It drafts an intent from `.devflow/charter.md` and moves the Process lines to `CLAUDE.md` after approval.
3. Delete `.devflow/charter.md` after the user approves.

Rollback: install the previous devflow version. The charter file is still in git history.
