Commit message: `feat(devflow): add workflow map, charter, triage, and next`

## 1. Session start

- [x] 1.1 Write `references/workflow-map.md` (40 lines or fewer) from the content of `references/devflow-rule.md` plus the "when to use what" table. Delete `references/devflow-rule.md`. Verify: `wc -l`.
- [x] 1.2 Write `scripts/session_start.py`: map, charter digest, pointer; stdlib only; fail open. Remove `--hook` mode from `scripts/latest_handoff.py`. Point `hooks/hooks.json` at the new script. Verify: tests pass.
- [x] 1.3 Write `tests/test_session_start.py` (no `.devflow/`, no charter, charter digest, handoff pointer, outside git). Move the hook test out of `tests/test_latest_handoff.py`. Verify: `python3 -m unittest discover -s tests` prints OK.

## 2. Skills

- [x] 2.1 Write `skills/charter/SKILL.md`, `skills/triage/SKILL.md`, `skills/next/SKILL.md`. Verify: read each against its spec.
- [x] 2.2 Update `skills/setup/SKILL.md`: four-line `.devflow/.gitignore`, the OpenSpec question, delete the old rule file after approval, no rule copy. Update `skills/handoff/SKILL.md` Step 3. Verify: read against the specs.

## 3. Docs and release

- [x] 3.1 Update `CLAUDE.md` (hook rule, paths) and `README.md` (map, charter, triage, next, new-project flow). Bump `plugin.json` to 0.5.0. Verify: `claude plugin validate .` passes.
- [x] 3.2 Live check on 2.1.314: start a session in a set-up temp repo and ask "what should I use to plan a feature?". Verify: the answer names the skill from the map.
