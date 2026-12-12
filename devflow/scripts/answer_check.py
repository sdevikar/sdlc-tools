#!/usr/bin/env python3
"""Stop hook: block once when a reply asks the user to decide without a brief.

The brief is the reply format of devflow:answer-with-context. Claude skips the
skill when a status report ends with a decision or a question. This check reads
`last_assistant_message`. It blocks when the reply has a decision trigger, has
no **Ask:** and **Recommendation:** lines, and the skill did not run this turn.

Code fences, inline code, and quote lines do not count. The block happens once:
it does nothing when `stop_hook_active` is true. It always exits 0.
"""

import json
import re
import sys

REASON = (
    "This reply asks the user to decide. "
    "Rewrite it with devflow:answer-with-context."
)
TRIGGERS = re.compile(
    r"do you want|should i\b|which option|decision for you|need your|\bconfirm\b",
    re.IGNORECASE,
)
SKILL_RE = re.compile(r"(^|:)answer-with-context$")


def visible(text):
    """Drop code fences, inline code, and quote lines."""
    text = re.sub(r"^\s*(```|~~~).*?^\s*(```|~~~)[^\n]*$", "", text, flags=re.M | re.S)
    text = re.sub(r"`[^`\n]*`", "", text)
    return "\n".join(l for l in text.splitlines() if not l.lstrip().startswith(">"))


def asks_decision(text):
    text = visible(text)
    return bool(TRIGGERS.search(text)) or any(
        l.rstrip().endswith("?") for l in text.splitlines()
    )


def has_brief(text):
    return "**Ask:**" in text and "**Recommendation:**" in text


def skill_ran_this_turn(path):
    """True if the transcript shows the skill call after the last real user prompt."""
    ran = False
    with open(path, encoding="utf-8") as f:
        for line in f:
            try:
                entry = json.loads(line)
            except ValueError:
                continue
            msg = entry.get("message") or {}
            content = msg.get("content")
            blocks = content if isinstance(content, list) else []
            if entry.get("type") == "user" and not entry.get("isMeta"):
                if isinstance(content, str) or not any(
                    b.get("type") == "tool_result" for b in blocks
                ):
                    ran = False  # a new user prompt starts a new turn
            elif entry.get("type") == "assistant":
                for b in blocks:
                    if b.get("type") == "tool_use" and b.get("name") == "Skill":
                        if SKILL_RE.search(str(b.get("input", {}).get("skill", ""))):
                            ran = True
    return ran


def main():
    data = json.load(sys.stdin)
    if data.get("stop_hook_active"):
        return
    text = data.get("last_assistant_message") or ""
    if has_brief(text) or not asks_decision(text):
        return
    path = data.get("transcript_path")
    if path and skill_ran_this_turn(path):
        return
    print(json.dumps({"decision": "block", "reason": REASON}))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        pass
    sys.exit(0)
