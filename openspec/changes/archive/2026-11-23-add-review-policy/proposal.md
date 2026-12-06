# Proposal

## Why

Anthropic's AI-native SDLC playbook keeps the review policy in `REVIEW.md` at the repo root: three passes (bugs, security, compliance with spec and plan), what counts as Important versus a Nit, a nit cap, and what not to report. No devflow skill writes it. The local `/code-review` that `devflow:self-review` runs reads `CLAUDE.md` but not `REVIEW.md`, so a `REVIEW.md` has no effect locally unless `CLAUDE.md` imports it.

## What Changes

- `devflow:setup` gets a step that drafts `REVIEW.md` from the playbook's example when the repo has none. It fills "Do not report" from what it finds in the repo: generated or vendored folders, lockfiles, and checks CI already runs. It writes the file only after the user says yes.
- The same step offers to add an `@REVIEW.md` import line to the project's `CLAUDE.md`, so the local `/code-review` follows the policy. It says the cost: the import loads in every session.
- `devflow:intent` does not write `REVIEW.md`. An intent covers one piece of work; `REVIEW.md` covers the whole repo.

## Capabilities

### New Capabilities

- `review-policy`: setup drafts the repo's `REVIEW.md` and offers the `CLAUDE.md` import.

### Modified Capabilities

None.

## Impact

- Changed: `skills/setup/SKILL.md`, `README.md`.
- No new review logic: the policy is plain text that `/code-review` and the managed Code Review service already read.
- The open change `review-compliance-pass` overlaps: its "apply REVIEW.md locally" part is no longer needed.
