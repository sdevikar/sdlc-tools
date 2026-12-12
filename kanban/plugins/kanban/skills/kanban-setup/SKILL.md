---
name: kanban-setup
description: Post-install setup for the kanban project. Checks openspec, initializes openspec if needed, and creates or syncs kanban.yaml.
license: MIT
version: '2'
---

## Steps

**1. Install openspec**

Run `openspec --version`.
If the command fails, ask the user for permission. If they agree, run `npm install -g @fission-ai/openspec`. If they decline, stop and report `failed: openspec missing`.

**2. Initialize openspec**

Check whether `openspec/config.yaml` exists.
If it is absent, run `npx openspec init` at the project root.

**3. Create or sync kanban.yaml**

If the tool `kanban_board_setup` (full name ends in `__kanban_board_setup`) is available, call it. It runs silently and returns one of:

- A status line (e.g. `Kanban init: …` or `Kanban sync: …`) → report it, skip to step 6.
- `convert-needed` → `kanban.yaml` exists but uses an unrecognized format. Read the file, show the user its current content, explain the expected format (see step 5), and help them convert it. Write the converted file, then continue to step 4.
- `error: <reason>` → report the error, skip to step 6 with outcome `failed`.

If the tool is not available, continue to steps 4 and 5 to scan and write kanban.yaml yourself.

**4. Scan changes**

Run `openspec list --json` to get each active change with its `completedTasks` and `totalTasks`. Collect archived changes from `openspec/changes/archive/`. For each active change with no tasks, call `openspec status --change "<name>" --json` to get artifact readiness.

**5. Assign lanes and write the board file**

| State | Lane | Status |
|---|---|---|
| Found in archive directory | Archived | archived |
| The card's lane is `Blocked` | Blocked | as the rows below |
| All tasks ticked | In Progress | tasks done |
| Some tasks ticked, for example 6 of 8 | In Progress | 6/8 tasks |
| 0 tasks ticked, for example 0 of 8 | Not Started | 0/8 tasks |
| No tasks; design = done | Not Started | design in progress |
| No tasks; proposal = done | Not Started | proposal written |
| anything else | Not Started | no proposal |

Use `$KANBAN_BOARD` relative to the project root as the board file path if that variable is set; otherwise use `kanban.yaml` at the project root. Call this path BOARD_PATH.

- **Init mode** (BOARD_PATH does not exist): create the file with all scanned entries. Use default priority 5.
- **Sync mode** (BOARD_PATH exists): for new changes, add an entry. For existing changes, update `lane` and `status` only, from the table. Preserve these fields as the user set them: `priority`, `notes`, `tags`, `assignee`, `githubIssue`. Keep a `Blocked` lane unless the change is now archived.

**6. Report**

Print one line that names the outcome:

```
Setup complete: openspec ready, kanban.yaml <created|synced|skipped|failed: reason>
```
