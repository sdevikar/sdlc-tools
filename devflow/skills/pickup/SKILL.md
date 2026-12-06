---
name: pickup
description: >
  Continues work from the current handoff for this branch. Finds the handoff
  in .devflow/handoffs/, checks it against git, reports any drift, and lists the
  next steps. Use when a session starts with a handoff pointer, or when the
  user asks to pick up, continue, or resume earlier work.
argument-hint: "[path to a handoff file] [-- what to do next]"
allowed-tools: Bash(python3 ${CLAUDE_PLUGIN_ROOT}/scripts/latest_handoff.py), Bash(python3 ${CLAUDE_PLUGIN_ROOT}/scripts/list_handoffs.py)
---

## What this skill does

Reads the current handoff, compares it with the git state, and reports each
difference. Then either starts the work the user described, or lists the next
steps and waits for the user to pick one.

---

## Step 1 — Parse arguments

Arguments: $ARGUMENTS

Split `$ARGUMENTS` into two parts:

- **Handoff path** — a token that ends in `.md` or starts with `/` or `.`.
  If present, use that file. Skip the lookup, even if a newer handoff exists.
- **User prompt** — everything that is not the handoff path. This is what the
  user wants to do next. It may be empty.

Examples:

| $ARGUMENTS | Handoff path | User prompt |
|---|---|---|
| *(empty)* | *(none)* | *(none)* |
| `implement step 2` | *(none)* | `implement step 2` |
| `.devflow/handoffs/handoff_foo_20261130-1200.md` | `.devflow/handoffs/handoff_foo_20261130-1200.md` | *(none)* |
| `.devflow/handoffs/handoff_foo_20261130-1200.md implement step 2` | `.devflow/handoffs/handoff_foo_20261130-1200.md` | `implement step 2` |

## Step 2 — Find the handoff

- If a handoff path was parsed in Step 1, use that file. Read the whole file. Continue to Step 3.
- Otherwise run `python3 ${CLAUDE_PLUGIN_ROOT}/scripts/list_handoffs.py`. It
  prints a JSON array of `{path, name, summary, branch}` for every open
  handoff, sorted newest-first.
- If the array is empty, tell the user no open handoffs exist. Ask for a path. Stop here.
- If the array has exactly one entry, use that file. Read the whole file. Continue to Step 3.
- If the array has more than one entry, ask the user which handoff to continue
  using `AskUserQuestion`. Format each option so the user can tell them apart:
  - `label`: the `summary` field (one line, what was happening)
  - `description`: the `name` field (the filename, visually secondary)
  List options in the order returned by the script (newest first). Wait for the
  user to pick one, then read that file. Continue to Step 3.

## Step 3 — Check for drift

Compare the handoff frontmatter with git. Run `git fetch --quiet` first if the
branch has an upstream.

| Check | Command | Report when |
|---|---|---|
| Branch | `git branch --show-current` | It differs from `branch` |
| HEAD | `git rev-parse HEAD` | It differs from `head` |
| New commits | `git log --oneline <head>..HEAD` | Any line is printed |
| Lost commits | `git merge-base --is-ancestor <head> HEAD` | Exit is not 0 |
| Uncommitted changes | `git status --short` | Any line is printed |
| Remote | `git rev-list --left-right --count @{u}...HEAD` | Either count is not 0 |

Report each difference as one plain sentence. For example:

- "HEAD moved by 1 commit since the handoff: `a1b2c3d fix: handle empty input`."
- "The handoff `head` is not in the current history. A rebase or reset is likely."
- "The branch is 2 commits behind its upstream."

If nothing differs, say "No drift since the handoff."

## Step 4 — Start or confirm

List the handoff's next steps as a numbered list. Mention open questions that
block a step.

- If the user gave a prompt in Step 1, start that work immediately. Do not ask
  for confirmation.
- If no prompt was given, ask the user which step to start. Do not start any
  step until the user responds.

---

## Constraints

- Never commit, push, or post to GitHub as part of a pickup.
- Do not edit the handoff file.
