# Tasks

Commit message: `feat(devflow): show the handoff pointer as a card above the prompt`

## 1. Mod

- [x] 1.1 Write `mod/session-band/` (manifest, `hooks/hooks.json`, `hooks/register.tsx`) per design D1 to D5. Verify: `claude plugin validate mod/session-band` passes.
- [x] 1.2 Write `mod/session-band/hooks/band.test.ts`: card shows the pointer lines, Hide removes it, pickup removes it, no handoff shows nothing. Verify: `claude plugin test mod/session-band` passes.
- [x] 1.3 Add `"modules": ["../mod/session-band/hooks/register.tsx"]` to `hooks/hooks.json`. Verify: `claude plugin validate .` passes with no warnings.

## 2. Docs and release

- [x] 2.1 Add a "Session band" section to `README.md` and bump `plugin.json` to 0.7.0. Verify: `claude plugin validate .` passes; `python3 -m unittest discover -s tests` prints OK.
- [x] 2.2 Live check on 2.1.314 with a copy of devflow: the module loads, `e.skill` for pickup is `devflow:pickup`. Verify: debug log or probe output.
