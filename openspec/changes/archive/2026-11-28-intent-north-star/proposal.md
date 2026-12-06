# Proposal

## Why

Commit `0fb297b` scoped an intent to one piece of work. That was a misreading. The user wants the intent to be the north star of the whole project, so that triage and next judge every idea against it. Example: a productivity plugin has one intent, productivity. A feature that does not serve productivity is `nice-to-have` at most, and `out-of-scope` if a constraint rules it out.

With per-work intents, triage offers a new intent for any off-goal idea. Then nothing guards the project's scope.

## What Changes

- `/devflow:intent` writes the intent for the whole project. Every line covers the project's goal.
- `/devflow:triage` puts an idea that serves no Proposed outcome in `nice-to-have` at most, or `out-of-scope` when a Constraints line rules it out. It no longer offers a new intent for such an idea.
- `/devflow:setup` offers an intent for the project, not for the next piece of work.
- The workflow map and README say the same.
- The charter conversion stays removed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `intent`: the intent covers the whole project.
- `triage`: an off-goal idea gets a bin, not a new intent.

## Impact

- Changed: `skills/intent/SKILL.md`, `skills/triage/SKILL.md`, `skills/setup/SKILL.md`, `references/workflow-map.md`, `README.md`.
- No script or hook changes.
- `intent/adopt-playbook-intent/intent.md` keeps its per-work scope until it is done. A north-star intent for devflow comes after it.
- `track-artifact-chain` puts plans at `intent/<id>/plan.md`, which assumes one intent per change. It needs a new plan path before anyone builds it.

## Non-goals

- Shipping phases (v1, v2). A later change adds them.
- Rewriting the existing intent of this repo.
