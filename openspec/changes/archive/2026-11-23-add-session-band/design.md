# Design

## Context

`scripts/session_start.py` builds the pointer and prints it as `systemMessage` (pointer only) and inside `additionalContext`. Plain hook text cannot draw a box. A mod can, through a `ui.render` hook on `{ component: 'AbovePrompt' }`. The mods reference (code.claude.com/docs/en/plugins/mods/reference) says `hooks/hooks.json` holds `modules` and "can also hold settings hooks under `hooks`", so one file holds both.

## Goals / Non-Goals

**Goals:** show the pointer to the person; reuse the Python logic; keep the text pointer as it is.

**Non-Goals:** config options, settings, animation, showing the card again after `/clear`.

## Decisions

- **D1. Reuse `session_start.py` through `$.process.run`.** The mod runs `python3 <plugin root>/scripts/session_start.py` with `{"cwd": ...}` on stdin and reads `systemMessage`. Those are the exact pointer lines Claude gets, so the two cannot drift. Alternatives: run `latest_handoff.py` and parse frontmatter with `$.fs` (repeats the line format in TSX); rewrite the search in TSX (repeats everything). Both repeat logic.
- **D2. Run it once in `session.start`.** A render hook runs often; a process per draw is waste. The lines are kept for the render hook.
- **D3. Module variables, not `$.state`.** The `$.state` key must be the plugin's name. The module loads as `devflow` in a session and as `session-band` under `claude plugin test`, so one contract cannot fit both. A hot reload resets the variables, and `session.start` runs again on reload, so the card comes back. The hook calls `$.ui.invalidate('ui.render')` after each change.
- **D4. Hide on `skill.prompt` for `devflow:pickup`.** That event fires for a typed `/devflow:pickup` and for the Skill tool, so both paths hide the card.
- **D5. Layout.** Round border in accent `#d97757`, a bold inverse ` HANDOFF ` title on the first line with the Hide button, pointer lines in muted `#87867f`, each truncated, width `bodyColumns`. At most 5 rows.
- **D6. Ship like kanban.** The mod lives at `mod/session-band/` with its own manifest so `claude plugin validate` and `claude plugin test` run on it. devflow's `hooks/hooks.json` names its module.

## Risks / Trade-offs

- [The skill name in `e.skill` may differ from `devflow:pickup`] → Live check on 2.1.314 confirms it.
- [`python3` missing or slow] → The run has a 5 s timeout; on any error the card shows nothing.
- [Mods are early access] → The text pointer stays as the fallback.
