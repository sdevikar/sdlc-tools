# Proposal

## Why

The session-start pointer to the open handoff is plain hook text. The person can miss it among the other start-up lines. A card above the prompt makes it easy to see.

## What Changes

- Add a mod (a function-hooks module) to devflow at `mod/session-band/`. It draws a bordered card above the prompt with the 3 pointer lines.
- The card shows at session start when an open handoff exists for the branch. It hides on a Hide button, or when `/devflow:pickup` runs.
- `hooks/hooks.json` names the module under `modules`, beside the existing command hooks.
- The text pointer from `scripts/session_start.py` stays unchanged. Claude still reads it.
- Bump the plugin to 0.7.0 and describe the band in `README.md`.

## Capabilities

### New Capabilities

- `session-band`: a visible card above the prompt that shows the session pointer to the person.

### Modified Capabilities

None. The `session-pointer` text and its selection rules do not change.

## Impact

- New: `mod/session-band/` (manifest, `hooks/hooks.json`, `hooks/register.tsx`, one test).
- Changed: `hooks/hooks.json`, `.claude-plugin/plugin.json`, `README.md`.
- The mod runs `python3 scripts/session_start.py` once at session start through `$.process.run`. No new dependencies.
