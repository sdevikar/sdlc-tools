# Tasks

## 1. Spike

- [ ] 1.1 Check if `claude plugin eval` fires the plugin's SessionStart and Stop hooks in a case, with one throwaway case. Verify: the case transcript holds the workflow map. If hooks do not fire, stop and report to the user.

## 2. Suite

- [ ] 2.1 Write the four cases under `evals/` (digest, triage, next, checkpoint). Verify: `claude plugin eval .` passes.
- [ ] 2.2 Add the digest-status case. Verify: it fails with the old heading and passes with the new one.

## 3. Rules and docs

- [ ] 3.1 Update `devflow/CLAUDE.md` and `README.md`. Verify: `openspec validate --all --strict` passes.

## Workflow follow-up

- Commit message: `test(devflow): add a plugin eval suite for skills and hooks`
