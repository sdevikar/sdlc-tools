# Tasks

## 1. Skills and map

- [ ] 1.1 Update `skills/atomic-commits/SKILL.md`: entry A reads `intent/<id>/plan.md`; a departing commit updates it. Verify: the skill names both rules.
- [ ] 1.2 Update `skills/intent/SKILL.md` Step 5: the next stage writes `spec.md` and `plan.md` in `intent/<id>/`. Verify: `claude plugin validate .` passes.
- [ ] 1.3 Add one row to `references/workflow-map.md`. Verify: the map stays at 40 lines or fewer and the tests pass.

## 2. Docs and check

- [ ] 2.1 Update `README.md` (artifact chain diagram). Verify: `openspec validate --all --strict` passes.

## Workflow follow-up

- Commit message: `feat(devflow): keep the spec and plan of an intent in git`
