# Design

## Context

The principle from the mission-ctrl assessment: hooks decide when, the main agent decides what. The session agent has the full context, so it makes the calls. Fixed text and cheap file reads give it the facts at the right moment.

## Decisions

### D1. The map is a static file, printed by the hook

`references/workflow-map.md` holds the map. `scripts/session_start.py` prints it, then the charter digest, then the handoff pointer, as SessionStart `additionalContext`. It prints only when `<git root>/.devflow/` exists, so projects without setup see nothing.

Rejected: a copied rule file (the current design). The copy goes stale after a plugin update, and setup must manage git ignore rules for it. Rejected: `CLAUDE.md` at the plugin root. Claude Code does not load it.

### D2. The user sees only the pointer

`systemMessage` holds the pointer lines only, as today. The map and digest go to `additionalContext` only. The user already knows the map; showing it at each start is noise.

### D3. The charter has fixed headings

`.devflow/charter.md` uses these `## ` headings in this order: Goal, Done means, Process, Out of scope, Parking lot, Rejected, Changes. The digest prints the body of the first four. Each body is cut to 8 lines, with a pointer to the file. "Done means" lines are checkboxes.

With no charter, the digest is one line that tells the agent to offer `/devflow:charter` once.

### D4. Triage writes board entries that sync keeps

kanban sync (`mergeSync`) keeps entries it does not know. When an OpenSpec change with the same `id` appears, sync keeps the entry's `tags` and `notes`. So triage uses a kebab-case `id` that can become the change name. It writes `tags` as a block list, because the kanban pane parses only that form. Fields: `id`, `title`, `lane: Not Started`, `priority`, `specPath: ""`, `summary`, `status: idea`, `createdAt`, `updatedAt`, `tags`, `notes`.

### D5. Next ranks in a fixed order

1. Broken things: a failing test or build that the agent knows of, or a handoff open question that blocks work.
2. Unblocked `mvp` items that check a "Done means" line.
3. The `mvp` item that unblocks the most others.

`nice-to-have` items show only when no `mvp` item is open. `out-of-scope` items never show. If the top item has an open handoff for its branch, `next` runs `devflow:pickup` after the user agrees.

### D6. Done is a fact, not a guess

When every "Done means" line is checked, `next` says the project is done and offers `/devflow:charter` to set a new finish line.

### D7. Setup removes the old rule file

If `.claude/rules/devflow.md` starts with `# devflow working files`, setup asks to delete it. It leaves any line it added to `info/exclude`, because that line is harmless.

## Risks

- The map adds about 40 lines to every session. The SessionStart output cap is 10,000 characters; the map and digest stay far below it.
- A hand-edited charter with other headings gives an empty digest. The charter skill writes the headings, and the digest names the file.
