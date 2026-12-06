# Proposal

## Why

Claude Code plan output is a wall of text in a terminal SSH session. It is hard
to read at your own pace, and you cannot mark a passage and leave a note on it
without editing the file and pasting context back into the chat.

`/annotate <plan>` opens the plan as rendered markdown. You read it, select a
passage, and type a note on it. When you press Done, Claude Code gets your notes
as a new prompt and responds to them. You type nothing else.

## What Changes

- **New plugin `annotate`** in the `sdlc-tools` marketplace, at `annotate/`. It
  registers `/annotate [<plan>]`, finds the plan file, runs the viewer, and
  submits the notes to Claude with `$.prompt.submit()`.
- **Two viewers, picked by the plugin option `viewer`:**
  - `tmux-textual` (default): a Python [Textual](https://textual.textualize.io/)
    app in a near-fullscreen tmux popup. `uv` runs it, and the script declares
    Textual inline, so the user installs nothing by hand.
  - `pane`: a pane inside Claude Code, drawn by the mod. No tmux, uv or Python.
- **`annotate` stands alone.** devflow does not depend on it, and it does not
  depend on devflow. The install command sets the viewer:
  `claude plugin install annotate@sdlc-tools --scope local [--config viewer=pane]`.
  No setup skill is needed.

## Background and options considered

### Problem

The user runs Claude Code over SSH from a Windows host to a remote Linux machine,
inside tmux. Plans appear as a long text scroll in the terminal.

### Options investigated

**Browser-based tools (ruled out).**
[plannotator](https://github.com/backnotprop/plannotator) and
[lavish-axi](https://github.com/kunchenguid/lavish-axi) need a browser on the
same machine as the binary. Here the binary is on Linux and the browser is on
Windows, so every session needs an SSH tunnel. lavish-axi also expects HTML plans,
not markdown.

**Textual app as a child process of the mod (ruled out, not feasible).**
The first draft had the mod start `python3 annotate_tui.py` and wait for it. A
mod cannot do this. `$.process.run` and `$.process.spawn` connect the child's
stdout and stderr to pipes. No call gives the terminal to the child. Claude
Code's fullscreen UI owns the screen, so Textual has nowhere to draw. Also,
`$.process.run` kills the child after 30 s by default and after 10 minutes at most.

**Textual in a tmux popup (selected as default).**
`tmux display-popup -E` runs a command in a floating window over the current
pane. The popup has its own terminal, so Textual can draw at almost full screen.
The mod starts the popup with `$.process.spawn`. That call has no timeout. The
mod waits for the popup to close.

**Native pane (selected as the alternative).**
The mod API has a `Pane` element. A pane can draw `Markdown`, `Input` and
`Button`, and the arrow keys scroll it. `$.ui.selection()` returns the text you
last selected with the mouse. In fullscreen mode a pane docks beside the chat at
up to 45% of the terminal width. Use it outside tmux, or where uv is not allowed.

### How Textual gets installed

- **pip into the user's Python (ruled out).** It changes a shared environment and
  needs a manual step. Textual is not installed in the user's Python 3.12 today.
- **uv with inline script metadata (selected).** `annotate_tui.py` starts with a
  PEP 723 block that declares `textual`. `uv run --script annotate_tui.py` builds
  a cached environment on first use and reuses it after that. A probe on the
  user's machine (uv 0.7.14) fetched Textual 8.2.8 in 1.1 s. A cached run took
  0.34 s. Nothing went into the user's Python.

### Loop-closing mechanism

- `$.session.append()` (first draft) is the wrong call. It stores a message row
  and does not start a turn.
- `$.prompt.submit()` is the correct call. Its doc says it submits "a turn of its
  own, once the session is idle". The mod calls it when you press Done.

## Capabilities

### New Capabilities

- `annotate-tui`: the `annotate` plugin, the `/annotate` command, plan lookup, the
  two viewers, the note model, and the prompt that Done submits.

### Modified Capabilities

*(none)*

## Impact

- **New plugin `annotate/`:** `.claude-plugin/plugin.json`, `hooks/hooks.json`,
  `hooks/register.tsx`, `hooks/annotate.test.tsx`, `scripts/annotate_tui.py`.
- **Changed files:** `.claude-plugin/marketplace.json` (new entry), `README.md`
  (install line). No devflow file changes.
- **Dependencies:** for `tmux-textual`, tmux and uv on `PATH`. uv fetches Textual
  from the package index on first use. `pane` needs neither.
- **Python dependency:** devflow's rule "Python scripts use the stdlib only"
  covers devflow, not this plugin. `annotate_tui.py` declares its one dependency
  inline.
- **Plan files:** the viewer does not change the plan file. Claude edits the plan
  if your notes ask for it.
