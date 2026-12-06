# Design

## Context

See proposal.md, "Why". devflow has one hook today: SessionStart runs `scripts/latest_handoff.py --hook` with the matcher `startup|clear|resume`. Hooks follow the plugin rule: print a pointer, never a document; on any error, exit 0 with no output.

## Goals / Non-Goals

- Goal: the hook decides *when*; the session agent decides *what*. The hook never reads the conversation.
- Non-goal: a perfect milestone detector. A missed milestone costs one stale handoff. A false alarm costs one short continuation.

## Decisions

### D1. Stop hook with `additionalContext`, not `decision: "block"`

Both continue the turn and pass through the same loop guards. `additionalContext` shows as "Stop hook feedback", with no error notice. Tested on 2.1.314 on 2026-11-23: the agent continued once, and the second Stop arrived with `stop_hook_active: true`.

Alternatives: a CLAUDE.md line (already in place, did not work); `SessionEnd` (1.5 s timeout, no model); `PreCompact` (shapes only the summary); the idle notification (side effects only).

### D2. Our own guards, not the 8-continuation cap

The cap resets on each tool call, and a handoff update uses tools. So the cap gives no protection. Guards: exit on `stop_hook_active`; write the state before printing the request; the handoff folder is not a signal.

### D3. State file per session

Path: `.devflow/.checkpoint/<session_id>.json` with `{"head": "<sha>", "time": <epoch seconds>}`. `checkpoint.py --start` (SessionStart) writes it only if missing. `checkpoint.py` (Stop) compares, and on a signal rewrites it with the current HEAD and time. The folder lives inside `.devflow/`, so git ignores it.

### D4. Signal times

- HEAD: compare the SHA, not times. A rebase or reset also counts.
- Docs: newest `mtime` under the four folders.
- OpenSpec: `mtime` of each directory under `openspec/changes/archive/`, and of each `tasks.md` with at least one checked box and no open box. Search `<root>/openspec` and `<root>/*/openspec` only. Do not walk the full tree.
- Skip rule: if a handoff with this session's ID has an `mtime` newer than the newest signal, record the state and exit. This covers the case where the user asked for a handoff in the same turn.

### D5. Session ID in the handoff skill

Plugin skills get `${CLAUDE_SESSION_ID}` substituted, per the current skills docs. The skill greps `.devflow/handoffs/` for `session: <id>` and rewrites the match. No mapping file is needed, and it works after a compaction.

### D6. Request text

```
devflow checkpoint: <signal, for example "new commit 1a2b3c4">.
Decide if the next session needs this in the handoff. If yes, run
/devflow:handoff to update this session's handoff in place and report the
path in one line. If no, reply with only: Handoff current.
```

A live test on 2.1.314 showed that an empty reply makes Claude Code re-prompt with "Your previous response had no visible output". The agent then repeated its whole answer. A fixed one-line reply avoids that.

## Risks / Trade-offs

- [The agent updates on every signal, even small ones] → The request names the signal, and the skill says to skip when nothing a next session needs changed. Measure: fewer than 1 in 5 requests should be useless.
- [The agent commits during the update and creates a new signal] → `stop_hook_active` stops the next ask in the same turn. The skill says never commit.
- [Parallel sessions in one worktree] → Each session has its own state and handoff file. The pointer shows the newest.
- [A large `.devflow/` slows the scan] → Four folders, `os.scandir` with no reads. Timeout 5 s, fail open.

## Migration Plan

Install the new version and run `/reload-plugins`. Old handoffs keep working with pickup. Rollback: install 0.3.1, or set `DEVFLOW_CHECKPOINT=off`.
