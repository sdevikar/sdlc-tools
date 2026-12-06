# Tasks

Commit message: `feat(devflow): show the handoff once, as a card that hides on the first prompt`

## 1. Hook

- [x] 1.1 `session_start.py`: drop `systemMessage`; `--band` prints the pointer alone. Update `tests/test_session_start.py`.

## 2. Band

- [x] 2.1 `register.tsx`: background color, `alignSelf="flex-start"` instead of the full width, run the script with `--band`.
- [x] 2.2 Hide on the first `prompt.submit` that is not `isMeta`; remove the `skill.prompt` hook. Update `band.test.tsx`.

## 3. Docs and version

- [x] 3.1 Update `devflow/README.md`.
- [x] 3.2 Bump devflow to 0.10.0 and session-band to 0.8.0.
