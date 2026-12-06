Commit message: `fix(devflow): make the intent the project north star`

## 1. Specs

- [x] 1.1 Add the `intent` and `triage` delta specs. Fix "charter" to "intent" in the Purpose lines of `openspec/specs/triage/spec.md` and `openspec/specs/next/spec.md`. Verify: `openspec validate --all --strict`.

## 2. Skills and docs

- [x] 2.1 `skills/intent/SKILL.md`: the description and Step 1 say the intent covers the whole project. Verify: read against the `intent` spec.
- [x] 2.2 `skills/intent/SKILL.md`: a feature request with an accepted intent goes to `/devflow:triage`. Verify: the "Feature request" scenario, read against Step 1.
- [x] 2.3 `skills/triage/SKILL.md` Step 2: an off-goal idea is `nice-to-have` at most, or `out-of-scope`; no new-intent offer. Verify: read against the `triage` spec.
- [x] 2.4 `skills/setup/SKILL.md`: offer an intent for the project. `references/workflow-map.md` and `README.md`: same wording, and drop the "serves no intent" edge from the triage diagram. Verify: `grep -rn 'piece of work\|its own intent' skills references README.md` finds only `next`'s "next piece of work".

## 3. Open question for later work

- [x] 3.1 Note in `track-artifact-chain/proposal.md` that its plan path assumes one intent per change.

## 4. Checks

- [x] 4.1 `claude plugin validate .`, `python3 -m unittest discover -s tests`, `openspec validate --all --strict`.
