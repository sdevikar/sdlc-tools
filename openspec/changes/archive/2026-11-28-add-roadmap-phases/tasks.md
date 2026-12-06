# Tasks

## 1. Session start digest

- [x] 1.1 Replace the intent tests in `devflow/tests/test_session_start.py` with roadmap tests: no roadmap, digest with phases, long sections cut to 8 lines.
- [x] 1.2 Change `digest()` in `devflow/scripts/session_start.py` to read `.devflow/ROADMAP.md`.

## 2. Skills

- [x] 2.1 Move `devflow/skills/intent/` to `devflow/skills/roadmap/` and rewrite the skill.
- [x] 2.2 Rewrite `triage` for bins plus phase tags read from the roadmap.
- [x] 2.3 Rewrite `next` for phase order and the roadmap done check.
- [x] 2.4 Update `setup` and `handoff`: `!ROADMAP.md` in `.devflow/.gitignore`, offer `/devflow:roadmap`, the REVIEW.md compliance line.

## 3. Docs and version

- [x] 3.1 Update `devflow/references/workflow-map.md` (40 lines max).
- [x] 3.2 Update `devflow/README.md` and `devflow/CLAUDE.md`.
- [x] 3.3 Bump `devflow/.claude-plugin/plugin.json` to 0.9.0.

## 4. This repo

- [x] 4.1 Delete `intent/`. Add `!ROADMAP.md` to `.devflow/.gitignore` and drop `!charter.md`.
- [x] 4.2 Fix the `intent/<id>/plan.md` path in `openspec/changes/track-artifact-chain/proposal.md`.

## 5. Checks

- [x] 5.1 In `devflow/`, run `python3 -m unittest discover -s tests` and `claude plugin validate .`.
- [x] 5.2 Run `openspec validate add-roadmap-phases --strict`.

## Workflow follow-up

- Commit: `feat(devflow): replace the intent with one tracked roadmap`. Push.
- Archive with `openspec archive add-roadmap-phases -y`. Commit and push.
