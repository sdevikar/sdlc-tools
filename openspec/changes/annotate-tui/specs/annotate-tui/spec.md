# Spec Delta

## Purpose

Lets the user read a plan as rendered markdown inside a terminal session, attach
notes to passages they select, and send those notes to Claude Code as a new turn
when they press Done.

## ADDED Requirements

### Requirement: Plugin installs on its own
The `annotate` plugin SHALL be listed in the `sdlc-tools` marketplace. It SHALL
NOT depend on devflow, and devflow SHALL NOT depend on it. The install command
SHALL be the only setup step.

#### Scenario: Install with the default viewer
- **WHEN** the user runs `claude plugin install annotate@sdlc-tools --scope local`
- **THEN** `/annotate` is available and uses the `tmux-textual` viewer

#### Scenario: Install with the pane viewer
- **WHEN** the user runs `claude plugin install annotate@sdlc-tools --scope local --config viewer=pane`
- **THEN** `/annotate` uses the `pane` viewer

#### Scenario: Used without devflow
- **WHEN** devflow is not installed and the user runs `/annotate <path>`
- **THEN** the viewer opens with that file

### Requirement: Command resolves plan file
The `/annotate` command SHALL resolve one plan file before it opens a viewer. An
argument that is a path to an existing file SHALL be used as given. Any other
argument SHALL select the most recently modified file in `.devflow/plans/` whose
name contains it. No argument SHALL select the most recently modified file in
`.devflow/plans/`.

#### Scenario: No argument, plans exist
- **WHEN** the user runs `/annotate` and `.devflow/plans/` contains at least one file
- **THEN** the viewer opens with the most recently modified file

#### Scenario: Name argument matches files
- **WHEN** the user runs `/annotate dockerize` and two files in `.devflow/plans/` contain `dockerize`
- **THEN** the viewer opens with the more recently modified of the two

#### Scenario: Path argument
- **WHEN** the user runs `/annotate ~/.claude/plans/my-plan.md` and that file exists
- **THEN** the viewer opens with that file

#### Scenario: No plan file found
- **WHEN** no file matches the argument, or `.devflow/plans/` is empty
- **THEN** the command output names what it looked for and no viewer opens

### Requirement: Command returns without waiting for Done
The `/annotate` command SHALL return its output as soon as the viewer opens. It
MUST NOT hold the session until the user presses Done.

#### Scenario: Viewer open, session free
- **WHEN** the viewer is open
- **THEN** the command output `Annotating <file>` shows in the transcript

### Requirement: Viewer is configurable
The viewer SHALL be the one that the plugin option `viewer` names:
`tmux-textual` (default) or `pane`. The option SHALL show in `/config` as
`annotate.viewer`.

#### Scenario: Default viewer
- **WHEN** `viewer` is not set
- **THEN** `/annotate` opens the `tmux-textual` viewer

#### Scenario: Pane viewer picked
- **WHEN** `viewer` is `pane`
- **THEN** `/annotate` opens a pane inside Claude Code

#### Scenario: tmux-textual preconditions fail
- **WHEN** `viewer` is `tmux-textual` and `TMUX` is not set, or `uv` is not on `PATH`
- **THEN** the command output names the missing piece and its fix, and no viewer opens

### Requirement: Textual needs no manual install
The `tmux-textual` viewer SHALL run its script with `uv run --script`. The script
SHALL declare Textual in inline script metadata. The viewer MUST NOT need the
user to install Textual by hand.

#### Scenario: First run on a machine without Textual
- **WHEN** Python cannot import `textual` and the user runs `/annotate`
- **THEN** uv fetches Textual into its cache and the popup opens

### Requirement: Viewer renders markdown
The viewer SHALL render the plan as formatted markdown, not raw text, and SHALL
let the user scroll it with the keyboard.

#### Scenario: Plan opens rendered
- **WHEN** the viewer opens a `.md` plan
- **THEN** headings, lists, bold text, code blocks and tables are styled, and the arrow keys scroll the plan

### Requirement: User can annotate a selected passage
The user SHALL be able to select text in the rendered plan with the mouse and
attach a note to it. The note SHALL keep the selected text as its quote. A note
added with no selection SHALL have no quote.

#### Scenario: Note on a selection
- **WHEN** the user selects a passage, presses `n`, types a note and presses Enter
- **THEN** the notes list shows the note with the selected passage as its quote

#### Scenario: Note with no selection
- **WHEN** the user presses `n` with nothing selected, types a note and presses Enter
- **THEN** the notes list shows the note with no quote

### Requirement: User can delete a note before Done
The user SHALL be able to remove any note before pressing Done.

#### Scenario: Delete a note
- **WHEN** the user presses the delete button of a note
- **THEN** the note leaves the notes list and is not submitted

### Requirement: Done submits notes as a new turn
When the user presses Done, the viewer SHALL close and the mod SHALL call
`$.prompt.submit()` with one prompt. The prompt contains the plan path and each
note with its quote. Claude Code SHALL start a turn from that prompt without any
other user action.

#### Scenario: Done with notes
- **WHEN** the user presses Done with two notes
- **THEN** the viewer closes, and Claude Code starts a turn whose prompt holds the plan path and both notes with their quotes

#### Scenario: Done while Claude is busy
- **WHEN** the user presses Done while a Claude turn runs
- **THEN** the prompt is submitted when that turn ends

#### Scenario: Done with no notes
- **WHEN** the user presses Done with no notes
- **THEN** the viewer closes and no prompt is submitted

### Requirement: Cancel submits nothing
If the user cancels, the viewer SHALL close and the mod SHALL submit no prompt.
The plan file SHALL stay unchanged.

#### Scenario: Cancel
- **WHEN** the user presses Esc (in `tmux-textual`, also `q`)
- **THEN** the viewer closes, no turn starts, and the plan file is unchanged
