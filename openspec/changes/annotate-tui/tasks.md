# Tasks

## 1. Probe the unverified behavior

Do this group first. Each probe settles one risk in `design.md — Risks`. If a
probe fails, apply the fallback in that table before you build the viewer.

Already settled on 2026-12-02: `uv run --script` with an inline `textual>=2`
dependency works on the user's machine (uv 0.7.14, Textual 8.2.8, 1.1 s first
run, 0.34 s cached), and Textual 8 has `Screen.get_selected_text()`.

- [ ] 1.1 In a throwaway mod, register `/annotate-probe`. It opens a pane with one
  button. The button calls `$.prompt.submit({ text: "Say probe-ok." })`. Verify
  that Claude starts a turn and answers with no typed input. Press the button
  during a running turn, and verify that the prompt runs after that turn.
- [x] 1.2 Run `time tmux display-popup -EE -w 95% -h 95% "sleep 3"` and verify it
  takes about 3 s. Run it with `"false"` and verify the popup stays open. In a
  uv script, select text in a Textual `Markdown` widget and verify that
  `get_selected_text()` returns it.
- [ ] 1.3 In the probe pane, draw a `Markdown` paragraph. Select part of it with
  the mouse, then press a button that shows `$.ui.selection()?.text` as a toast.
  Verify that the toast shows the selected text.

## 2. Plugin skeleton, command, plan lookup, submit

- [x] 2.1 Create `annotate/.claude-plugin/plugin.json` with the `viewer`
  `userConfig` field from `design.md — D5`, `annotate/hooks/hooks.json`, and
  `annotate/hooks/register.tsx`. Run `claude plugin validate annotate`.
- [x] 2.2 Add `annotate` to `.claude-plugin/marketplace.json` and the install line
  from `design.md — D6` to `README.md`. Do not touch devflow's manifest.
- [ ] 2.3 Register `/annotate` with `argumentHint: "[plan name or path]"` in
  `session.start`. Verify that it shows in the typeahead.
- [x] 2.4 Implement plan lookup as in `design.md — D2`. Test the four spec
  scenarios of "Command resolves plan file" in `annotate/hooks/annotate.test.tsx`.
- [x] 2.5 Implement the prompt builder from `design.md — D7`. Test it with one
  quoted note and one note with no quote.
- [x] 2.6 Test that an unset `viewer` picks `tmux-textual`, and that `pane` picks
  the pane.

## 3. `tmux-textual` viewer

- [x] 3.1 Write `annotate/scripts/annotate_tui.py` with the PEP 723 block from
  `design.md — D3`. Arguments: the plan path and `--out <file>`. It renders the
  plan, adds notes with `n` on the selected text, writes the notes JSON on Done
  (`Ctrl+D` or the Done button), and writes nothing on `Esc` or `q`. Both exit 0.
- [x] 3.2 In the mod, check the preconditions in `design.md — D3`. Return the fix
  as text when one fails.
- [x] 3.3 Start the popup with `$.process.spawn` in a detached loop. When the loop
  ends, read the out file if it exists, submit the prompt, and delete the file.

## 4. `pane` viewer

- [x] 4.1 Open the pane from the `/annotate` hook and return `Annotating <file>`
  at once. Render the plan with `Markdown`.
- [x] 4.2 Add the `n` button, the note `Input`, and the notes list with delete
  buttons, as in `design.md — D4`.
- [x] 4.3 Add Done (`d`): close the pane, then submit the prompt if there is at
  least one note. Closing with Esc or the close mark submits nothing.
- [x] 4.4 In `annotate.test.tsx`, mount the pane on the `terminal` surface. Add a
  note, press Done, and check that the session got one prompt. Cancel, and check
  that it got none.

## 5. End-to-end check, per viewer

- [ ] 5.1 Install with `claude plugin install annotate@sdlc-tools --scope local`,
  and once more with `--config viewer=pane`. Verify that `/config` shows the
  matching `annotate.viewer` value each time.
- [ ] 5.2 Run `/annotate` on a real plan in `.devflow/plans/`. Add two notes on
  selected passages and press Done. Verify that Claude answers both notes with
  no typed input.
- [ ] 5.3 Run `/annotate`, then cancel. Verify that no turn starts and that
  `git diff` shows no change to the plan file.

## Workflow notes

- Load the `plugin-authoring` skill before you write mod code. Grep its
  `claude-code.d.ts` for each API you use.
- Run `claude plugin validate annotate` and `claude plugin test annotate` before
  the commit.
- Commit message: `feat(annotate): add /annotate plan viewer plugin`.
- Archive the change after group 5 passes for both viewers.
