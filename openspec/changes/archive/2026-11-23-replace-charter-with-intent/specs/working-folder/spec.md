## REMOVED Requirements

### Requirement: Tracked charter

**Reason**: The intent lives in `intent/`, outside `.devflow/`, so a root `.gitignore` pattern for `.devflow/` cannot hide it.

**Migration**: Setup writes `.devflow/.gitignore` with `*`, `!.gitignore`, and `!kanban.yaml`. An old `!charter.md` line is harmless.
