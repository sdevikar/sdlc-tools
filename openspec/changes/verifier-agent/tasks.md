# Tasks

## 1. Agent

- [ ] 1.1 Add `agents/verifier.md` with the supported plugin-agent fields only. Verify: `claude plugin validate .` passes and `claude agents` (or `/agents`) lists `devflow:verifier`.

## 2. Wiring

- [ ] 2.1 Add the offer to `skills/atomic-commits/SKILL.md` and one row to `references/workflow-map.md`. Verify: the map stays at 40 lines or fewer and the tests pass.
- [ ] 2.2 Live check on Claude Code 2.1.314: a scratch repo with a plan and a wrong output gets a report with the mismatch and no edits. Verify: `git status` is clean after the run.

## 3. Docs

- [ ] 3.1 Update `README.md`. Verify: `openspec validate --all --strict` passes.

## Workflow follow-up

- Commit message: `feat(devflow): add a report-only verifier agent`
