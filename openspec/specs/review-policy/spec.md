# review-policy Specification

## Purpose
Gives each repo that installs devflow a review policy in `REVIEW.md`, in the playbook's format, that the local `/code-review` can also follow.

## Requirements

### Requirement: Draft REVIEW.md at setup

When the repo root has no `REVIEW.md`, `devflow:setup` SHALL show a draft with the playbook's sections: Passes (bugs, security, compliance), What Important means here, Cap the nits, and Do not report. It SHALL write the file only after the user says yes.

#### Scenario: Repo without REVIEW.md

- **WHEN** the user runs `/devflow:setup` in a repo with no `REVIEW.md`
- **THEN** setup shows a draft and writes `REVIEW.md` only after the user says yes

#### Scenario: Repo with REVIEW.md

- **WHEN** the repo root already has `REVIEW.md`
- **THEN** setup leaves the file as it is

### Requirement: Fill skips from the repo

The draft's "Do not report" section SHALL list the generated or vendored folders, lockfiles, and CI-enforced checks that setup finds in the repo, and no example paths that do not exist.

#### Scenario: Lockfile present

- **WHEN** the repo holds `package-lock.json`
- **THEN** the draft's "Do not report" lists `package-lock.json`

### Requirement: Offer the CLAUDE.md import

When `REVIEW.md` exists and the project's `CLAUDE.md` has no `@REVIEW.md` line, setup SHALL offer to add one, and say that the import loads in every session. It SHALL edit `CLAUDE.md` only after the user says yes.

#### Scenario: User accepts the import

- **WHEN** the user says yes to the import
- **THEN** `CLAUDE.md` holds a line with only `@REVIEW.md`
