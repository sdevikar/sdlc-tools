## REMOVED Requirements

### Requirement: Charter file

**Reason**: The `intent` capability replaces the charter with the playbook's `intent.md`.

**Migration**: Run `/devflow:intent`. It reads `.devflow/charter.md` and drafts `intent/<id>/intent.md` from it. Move the Process lines to the project's `CLAUDE.md`.

### Requirement: Changes log

**Reason**: Git tracks `intent/`, so the commit history records each change and its reason.

**Migration**: None. Put the reason in the commit message.
