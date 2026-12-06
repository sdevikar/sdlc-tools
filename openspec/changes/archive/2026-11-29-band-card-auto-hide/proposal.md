# Proposal

## Why

The handoff card above the prompt has a border across the whole terminal and no background, so it does not look like a card. The same pointer also shows at the top of the session as the SessionStart hook's `systemMessage`, so the user reads it twice. No mod can draw or color that top line (it is no `ui.render` component), so the card stays and the line goes. The card also stays after the user starts work, until they press Hide.

## What Changes

- The card gets a dark background and a border that fits its text, not the full width.
- `session_start.py` prints no `systemMessage`. With `--band`, it prints the pointer lines alone, and the band reads those.
- The card hides on the person's first prompt. A typed `/devflow:pickup` counts. The `skill.prompt` hook on pickup goes.

## Capabilities

### Modified Capabilities

- `session-band`: the card's look, and when it hides.
- `workflow-map`: the hook prints no `systemMessage`.

## Impact

`devflow/mod/session-band/hooks/register.tsx`, its test, `devflow/scripts/session_start.py`, its test, `devflow/README.md`. devflow 0.10.0, session-band 0.8.0.
