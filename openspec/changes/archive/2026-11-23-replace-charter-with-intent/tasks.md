# Tasks

## 1. Session start digest

- [x] 1.1 Replace the charter digest in `scripts/session_start.py` with the intent digest: accepted intents (at most 3, in id order) with title, path, Proposed outcome, and Constraints, each cut to 8 lines; one line for drafts; one offer line when none exist. Verify: `python3 -m unittest discover -s tests` passes.
- [x] 1.2 Update `tests/test_session_start.py`: no intent, draft only, accepted digest with cut-off, a fourth accepted intent named as "more", and done or rejected intents left out. Verify: the same command passes.

## 2. Skills

- [x] 2.1 Rename `skills/charter/` to `skills/intent/` and rewrite it for the playbook template, the brainstorm questions, the status values, the charter conversion, and the commit offer. Verify: `claude plugin validate .` passes.
- [x] 2.2 Update `skills/triage/SKILL.md`: bin against accepted intents, offer `/devflow:intent` for a new goal, no charter edit. Verify: no `charter` string remains in the file.
- [x] 2.3 Update `skills/next/SKILL.md`: read `intent/`, draft intents block, done means every accepted intent is done. Verify: no `charter` string remains.
- [x] 2.4 Update `skills/setup/SKILL.md` and `skills/handoff/SKILL.md`: three-line `.devflow/.gitignore`, offer to convert an old charter. Verify: no `charter` string remains except in the conversion step.

## 3. Docs

- [x] 3.1 Update `references/workflow-map.md`: intent rows and the CLAUDE.md rule; 40 lines or fewer. Verify: the map line-count test passes.
- [x] 3.2 Update `README.md`, `CLAUDE.md`, the root `README.md`, and `docs/decisions.md` with the intent flow and diagrams. Verify: `grep -rn charter` in these files shows only history and migration lines.

## 4. Check

- [x] 4.1 Live check on Claude Code 2.1.314: a session in a scratch repo with one accepted intent shows the intent digest. Verify: the transcript holds the intent title and outcomes.
- [x] 4.2 Run `openspec validate --all --strict` and `claude plugin validate .`. Verify: both pass.

## Workflow follow-up

- Commit message: `feat(devflow): replace the charter with the playbook's intent.md`
- Run `/opsx:archive replace-charter-with-intent` after the commit.
