## ADDED Requirements

### Requirement: Tracked charter

Git SHALL also track `.devflow/charter.md`. `.devflow/.gitignore` SHALL hold `*`, `!.gitignore`, `!kanban.yaml`, and `!charter.md`.

#### Scenario: Charter tracked

- **WHEN** setup writes `.devflow/.gitignore` in a fresh project
- **THEN** `git check-ignore -q .devflow/charter.md` exits 1
