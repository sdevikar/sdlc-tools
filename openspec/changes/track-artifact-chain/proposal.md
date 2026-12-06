## Why

The playbook's chain is a set of committed files: `intent.md`, then `spec.md`, then `plan.md`, then the diff and its tests. Each stage ends with a commit, and the PR review checks the diff against `plan.md`. In devflow the chain stops after the intent. Superpowers plans go to `.devflow/plans/`, which git ignores, and this repo keeps `openspec/` local. A later session or reviewer cannot see what was planned.

Playbook: "Commit the approved plan as plan.md. The plan joins the audit trail, and the PR review play (Stage 5: Deploy) checks the eventual diff against it." And: "When implementation departs from the plan, update plan.md in the same commit."

## What Changes

- An approved plan for an intent goes to `intent/<id>/plan.md`, next to the intent, and git tracks it. Plans with no intent stay in `.devflow/plans/`.
- With no OpenSpec, the design from `superpowers:brainstorming` goes to `intent/<id>/spec.md`. With OpenSpec, the change `openspec/changes/<id>/` is the spec, and the plan links to it.
- `atomic-commits` reads `intent/<id>/plan.md` as the source of truth. When a commit departs from the plan, the same commit updates `plan.md`.
- The workflow map gets one row for where specs and plans of an intent go.

## Capabilities

### New Capabilities
- `artifact-chain`: Where the spec and plan of an intent live, and how the plan stays in step with the commits.

### Modified Capabilities
- None. `workflow-map` changes only its text, not a requirement.

## Impact

- `skills/atomic-commits/SKILL.md`, `skills/intent/SKILL.md` (next-stage offer), `references/workflow-map.md`, `README.md`.
- No script or hook changes.
- Open question: change `add-roadmap-phases` deletes `intent/` and the `intent` skill. The paths `intent/<id>/plan.md` and `intent/<id>/spec.md` no longer exist, so this proposal needs new paths before it is built.
- Open question: should this repo also track `openspec/`? Today `devflow/CLAUDE.md` says it is local only. This change does not touch that rule.
