Commit message: `feat(devflow): add handoff checkpoint and in-place session handoffs`

## 1. Checkpoint hook

- [x] 1.1 Write `scripts/checkpoint.py` with `--start` (baseline) and Stop modes per design D2 to D4 and D6, stdlib only. Verify: `tests/test_checkpoint.py` passes.
- [x] 1.2 Write `tests/test_checkpoint.py` (unittest, real git repo in a temp folder): no signal, commit signal, docs signal, archived OpenSpec change, `stop_hook_active`, same signal twice, session handoff newer, `DEVFLOW_CHECKPOINT=off`, not a git repo. Verify: `python3 -m unittest discover -s tests` prints OK.
- [x] 1.3 Update `hooks/hooks.json`: SessionStart matcher `startup|clear|resume|compact` runs `latest_handoff.py --hook` and `checkpoint.py --start`; add Stop running `checkpoint.py`; timeout 5 s on each. Verify: `claude plugin validate .` passes with no warnings.

## 2. Pointer

- [x] 2.1 In `scripts/latest_handoff.py`, select by `mtime` and print the 3-line pointer per the `session-pointer` spec. Update `tests/test_latest_handoff.py`. Verify: tests pass.

## 3. Handoff skill

- [x] 3.1 Rewrite `skills/handoff/SKILL.md`: `session` and `summary` keys; find and rewrite this session's file; sections Goal, State (max 3), Decisions, Dead ends, Open questions, Next steps, Artifacts (paths not in git only); about 40 lines; the `git log` self-test; replace the "one handoff per run" rule. Verify: read the file against the `session-handoff` spec.

## 4. Docs and release

- [x] 4.1 Update `README.md` (checkpoint, kill switch) and bump `plugin.json` to 0.4.0. Verify: `claude plugin validate .` passes.
- [x] 4.2 Manual check on 2.1.314: commit in a test session, see one checkpoint request, see one handoff file after two requests. Verify: one file in `.devflow/handoffs/` with this session's ID.
