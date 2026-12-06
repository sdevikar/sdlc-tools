# Design

## Context

See `proposal.md — Why` for motivation.

The change adds one plugin, `annotate/`, next to `devflow/` in the `sdlc-tools`
marketplace. Its mod, `annotate/hooks/register.tsx`, owns four steps:

1. Register `/annotate` and resolve the plan file.
2. Run a viewer. The plugin option `viewer` picks it.
3. Collect notes. A note is `{ quote?: string, text: string }`.
4. On Done, build one prompt from the notes and call `$.prompt.submit()`.

Only step 2 differs between the viewers.

```mermaid
sequenceDiagram
    actor U as User
    participant M as annotate mod
    participant V as Viewer (tmux popup or pane)
    participant C as Claude
    U->>M: /annotate dockerize
    M->>M: resolve .devflow/plans/*dockerize*
    M->>V: open with plan text
    M-->>U: "Annotating <file>" (command returns at once)
    U->>V: read, select text, type notes
    U->>V: Done
    V->>M: notes
    M->>C: $.prompt.submit(notes prompt)
    C-->>U: response to each note
```

## Goals / Non-Goals

**Goals:**
- `/annotate [<plan>]` shows the plan as rendered markdown that you can scroll.
- You can select a passage and attach a note to it.
- Done starts a Claude turn with your notes. You take no other action.
- It works over SSH with no browser and no tunnel.
- No manual install of Python packages.

**Non-Goals:**
- Writing notes into the plan file. Claude edits the plan if a note asks for it.
- Keeping notes after you cancel or close Claude Code.
- Multi-user annotation, rich text, or images in notes.
- Falling back from one viewer to the other when the picked one cannot run.

## Decisions

### D1: The `/annotate` command returns at once

**Decision:** `session.start` calls `$.command.register({ name: "annotate", ... })`.
A `command.run` hook on `{ command: "annotate" }` resolves the plan, starts the
viewer, and returns `{ text: "Annotating <file>" }` without waiting for Done.

**Why:** A command hook that waits blocks the session. The `tmux-textual` viewer
waits in a detached async loop, like the `session.start` example on
`$.process.spawn` in the API types.

### D2: Plan resolution

**Decision:**
- An argument that is a path to an existing file → use it. This covers Claude
  Code plan-mode files in `~/.claude/plans/`.
- Any other argument → the newest file in `.devflow/plans/` whose name contains it.
- No argument → the newest file in `.devflow/plans/`.
- No match → the command returns an error text and opens no viewer.

**Why:** "First file that contains the string" depends on directory order. The
newest match is predictable.

### D3: `tmux-textual` viewer (default)

**Decision:** The mod runs
`$.process.spawn({ argv: ["tmux", "display-popup", "-EE", "-w", "95%", "-h", "95%", <command>] })`.
`<command>` is
`uv run --script <plugin root>/scripts/annotate_tui.py <plan> --out <tmp>.json`.

- `annotate_tui.py` starts with a PEP 723 block:

  ```python
  # /// script
  # requires-python = ">=3.10"
  # dependencies = ["textual>=8,<9"]
  # ///
  ```

  uv builds and caches the environment on first run. The major-version pin keeps
  Textual API changes out.
- The app renders the plan with Textual's `Markdown` widget. You select text with
  the mouse and press `n`. The app reads the selection with
  `Screen.get_selected_text()` and opens a note input. `Ctrl+D` or the Done
  button writes `[{ "quote": ..., "text": ... }]` to `--out` and exits 0. `Esc`
  or `q` writes nothing and also exits 0. Only a crash exits non-zero.
- `-EE` closes the popup only when the command exits 0. A uv or Textual error
  stays on screen until the user presses a key.
- The mod waits for the spawn loop to end. If the out file exists, the mod reads
  it, submits, and deletes the file. If the file does not exist, you cancelled.

**Why:** The popup gives the full screen to the reader. uv removes the manual
`pip install`. The out file is the only Done signal, so the design does not depend on
tmux passing on the popup's exit code.

**Preconditions:** the mod checks these before it opens the popup. If one fails,
the command returns the fix as text and opens no viewer:
- `TMUX` is set. If not, the fix is: start Claude Code inside tmux, or set
  `annotate.viewer` to `pane` in `/config`.
- `uv` is on `PATH`. If not, the fix is the uv install command, or the `pane`
  viewer.

### D4: `pane` viewer

**Decision:** `$.ui.open({ id: "annotate", title, focus: true })` opens the pane.
A `ui.render` hook on `{ component: "Pane", requestId: "annotate" }` draws:

| Part | Element | Behavior |
|---|---|---|
| Plan | `Markdown` | Rendered plan. Arrow keys scroll it while the pane has focus. |
| Note on selection | `Button`, hotkey `n` | Reads `$.ui.selection()`. Stores its text as the quote and shows the note input. With no selection, the note has no quote. |
| Note input | `Input`, `rows: 3` | Enter adds the note. |
| Notes list | `Text` + `Button` per note | Shows each quote and note. A delete button removes the note. |
| Done | `Button`, hotkey `d` | Closes the pane and submits the notes. |
| Cancel | `Esc` or the close mark | Closes the pane. No prompt is submitted. |

**Why:** It runs anywhere Claude Code runs, with no tmux, uv or Python.

**Limits:**
- Selection needs the fullscreen layout (`"tui": "fullscreen"`). Without it,
  `$.ui.selection()` returns `undefined`, so notes have no quote.
- The docked pane is at most 45% of the terminal width.
- One `Markdown` element draws at most 100,000 characters.

### D5: Viewer option

**Decision:** `annotate/.claude-plugin/plugin.json` declares a `userConfig` string
field `viewer` with `options: ["tmux-textual", "pane"]` and
`default: "tmux-textual"`. The mod reads it from `register`'s `options`.

**Why:** Claude Code already sets, stores and edits plugin options, so the plugin
needs no setup skill:
- `claude plugin install --config viewer=pane` sets it at install time.
- `/plugin configure` and the `/config` row `annotate.viewer` change it later. A
  change reloads the module.

The value lives in `~/.claude/settings.json` under
`pluginConfigs["annotate@sdlc-tools"].options.viewer`, so it applies to every
project. That suits a display preference.

### D6: Packaging

**Decision:**
- `.claude-plugin/marketplace.json` lists `annotate` with `"source": "./annotate"`.
- `annotate` and devflow do not depend on each other.
- The repo `README.md` gets the install line:
  `claude plugin install annotate@sdlc-tools --scope local [--config viewer=pane]`.

**Why:** No devflow skill calls `/annotate`, and `/annotate` needs no devflow skill.
They touch at one point: with no argument, `/annotate` looks in `.devflow/plans/`.
Without devflow, the user passes a path. The uv and tmux checks run when
`/annotate` runs (D3), so a setup step would only repeat them.

### D7: The submitted prompt

**Decision:** Done submits one prompt:

```text
I annotated the plan <path>. Respond to each note. Each note quotes the text it is about.

1. > <quote>
   <note>

2. (no quote) <note>
```

With no notes, Done closes the viewer and submits nothing.

**Why:** The quote anchors each note to the passage you selected. That passage
can be anywhere, not only under a heading. Claude has the plan path and can read
or edit the plan.

## Risks / Trade-offs

| Risk | Mitigation |
|---|---|
| `$.prompt.submit()` from a hook does not start a turn | Probe task 1.1. Its doc says it does, once the session is idle. |
| `tmux display-popup` returns before the popup closes, or `-EE` does not keep a failed popup open | Probe task 1.2. If it returns early, wrap the command with `tmux wait-for`. If `-EE` does not work, the script catches its own errors and waits for a key. |
| Mouse selection in Textual's `Markdown` widget does not reach `get_selected_text()` | Probe task 1.2. The API exists in Textual 8.2.8. If the widget does not take part, `n` attaches the note to the heading in view. |
| The package index is not reachable on first `tmux-textual` run | `-EE` keeps uv's error on screen. The user picks `pane` in `/config`. |
| `$.ui.selection()` does not return text selected inside a pane | Probe task 1.3. If it fails, `n` attaches a note to a heading picked from a `Select`. |
