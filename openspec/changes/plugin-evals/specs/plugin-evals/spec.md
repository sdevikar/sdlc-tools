## Purpose

The eval suite catches regressions in devflow's skills, hooks, and workflow map before a commit, as the playbook's continuous evals do for agent configuration.

## ADDED Requirements

### Requirement: Eval suite

The plugin SHALL hold an `evals/` folder that `claude plugin eval .` runs. It SHALL have at least one case each for the intent digest, triage, next, and the checkpoint request. Each case SHALL have at least one grader.

#### Scenario: Suite runs

- **WHEN** the developer runs `claude plugin eval .` in `devflow/`
- **THEN** each case reports a score and the run exits 0 when all cases pass

### Requirement: Bug becomes a case

Each devflow bug found in a live run SHALL get an eval case that fails on the old behavior.

#### Scenario: Digest status bug

- **WHEN** the suite runs against a digest without the "Accepted intents" heading
- **THEN** the digest-status case fails

### Requirement: When to run

`devflow/CLAUDE.md` SHALL tell the agent to run `claude plugin eval .` before each commit that changes a skill, a hook, or `references/workflow-map.md`, and to show the result.

#### Scenario: Skill change

- **WHEN** a commit changes `skills/triage/SKILL.md`
- **THEN** the session shows the eval result before the commit
