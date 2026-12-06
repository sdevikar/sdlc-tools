# Proposal

## Why

When asked to revise a plan, agents patch the old file or write the new one as a review of the old one. Real results: a file titled "Revised plan" with a "Review of the first plan" section, a "Changes to the swan plan" section, headings labelled "(concern 3)" that point at the user's prompt, facts sourced as "Confirmed 2026-12-02", and Q&A answers added with ten small Edits that left "Out of scope" contradicting a new section. These documents feed new sessions and agents, which never saw the chat or the old version.

## What Changes

- New skill `devflow:rewriting-documents`. It defines what a revised document is: one whole-file Write, current state only, a source per fact, one `Tentative — needs <x>` marker for unconfirmed decisions, and all sections in agreement.
- The decision record goes to the handoff or a `<doc>-decisions.md` file. The change summary goes in the chat reply.
- A grep check for history words, and a fresh-subagent read test for documents that a new agent will read.
- One row in `references/workflow-map.md` and one row in the README skill table.

## Capabilities

### New Capabilities

- `rewriting-documents`: revisions of plans, specs, designs, proposals, and READMEs come out as fresh, self-contained documents.

### Modified Capabilities

None.

## Impact

- New: `skills/rewriting-documents/SKILL.md`.
- Changed: `references/workflow-map.md` (40 lines, the test's limit), `README.md`.
- Handoffs, changelogs, and decision logs keep their history. The skill does not apply to them.
