# Spec Delta

## REMOVED Requirements

### Requirement: Init observer runs after `/init`
**Reason**: `/init` is a built-in Claude Code command and must stay unchanged. The dialog runs from `/kanban:setup` instead.
**Migration**: Run `/kanban:setup`. See the `zero-config-install` requirement "Setup writes kanban.yaml without a dialog".

### Requirement: User confirms kanban creation or sync
**Reason**: Moved to the setup flow.
**Migration**: The setup tool writes the board without asking. See the `zero-config-install` requirement "Setup writes kanban.yaml without a dialog".

### Requirement: Openspec unavailable is handled gracefully
**Reason**: Moved to the setup flow.
**Migration**: See the scenario "openspec command fails" in the `zero-config-install` requirement "Setup writes kanban.yaml without a dialog".
