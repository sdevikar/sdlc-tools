## Purpose

The verifier is a report-only subagent that checks a finished change in a fresh context, so the session that wrote the code is not the only judge of done.

## ADDED Requirements

### Requirement: Verifier agent

The plugin SHALL ship `agents/verifier.md` with `name: verifier` and `tools: Bash, Read`. The agent SHALL run the commands of the project's `## Verifying your work` block, or the test command when that block is missing, and exercise the changed behavior.

#### Scenario: Agent loads

- **WHEN** the plugin is installed
- **THEN** the agent list holds `devflow:verifier`

### Requirement: Report only

The verifier SHALL report what it ran, what it saw, and each mismatch with `intent/<id>/plan.md` and the intent's Proposed outcome. It SHALL NOT edit any file.

#### Scenario: Mismatch

- **WHEN** the plan says `conv --help` prints usage and the command prints nothing
- **THEN** the report names that mismatch and no file changes

### Requirement: Offer before done

After the last commit of a plan, `atomic-commits` SHALL offer to run `devflow:verifier` before it reports the work done. It SHALL NOT block when the user skips it.

#### Scenario: User skips

- **WHEN** the user declines the verifier
- **THEN** the skill reports the work done and notes that the verifier did not run
