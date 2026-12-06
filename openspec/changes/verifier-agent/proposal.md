## Why

The playbook turns repeated jobs into subagents in `.claude/agents/`. Its example is a verifier that "runs the app and checks the change works before the session reports done", with only `Bash` and `Read`, and that reports "any behavior that does not match plan.md. Do not fix anything; report only." devflow has no such check. The session that wrote the code also judges whether it is done, in the same context.

## What Changes

- The plugin ships `agents/verifier.md`, loaded as `devflow:verifier`. Its tools are `Bash` and `Read`.
- The verifier runs the commands in the project's `## Verifying your work` block, exercises the changed behavior, and reports what it ran, what it saw, and each mismatch with `intent/<id>/plan.md` and the intent's Proposed outcome. It fixes nothing.
- `atomic-commits` offers the verifier after the last commit of a plan, before it reports the work done. The user may skip it.
- The workflow map gets one row: "Before reporting a planned item done → `devflow:verifier`".

## Capabilities

### New Capabilities
- `verifier`: A report-only subagent that checks a finished change against the verify commands, the plan, and the intent outcomes.

### Modified Capabilities
- None.

## Impact

- New `agents/verifier.md`. `skills/atomic-commits/SKILL.md`, `references/workflow-map.md`, `README.md`.
- Works best after `claude-md-feedback` (the verify block) and `track-artifact-chain` (the plan file). Without them, the verifier uses the project's test command and the intent only.
- The verifier recommends; it never blocks a commit. This keeps the intent constraint "No judge or gate that blocks work."
