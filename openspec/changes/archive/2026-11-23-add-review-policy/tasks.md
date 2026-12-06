# Tasks

Commit message: `feat(devflow): draft REVIEW.md at setup`

## 1. Setup step

- [x] 1.1 Add a "Review policy" step to `skills/setup/SKILL.md` before Done: skip if `REVIEW.md` exists, draft from the playbook example with repo-found skips, write on yes, then offer the `@REVIEW.md` import in `CLAUDE.md`. Verify: `claude plugin validate .` passes.
- [x] 1.2 Name the step in the setup description and in the setup section of `README.md`. Verify: `grep -n REVIEW.md README.md skills/setup/SKILL.md`.
