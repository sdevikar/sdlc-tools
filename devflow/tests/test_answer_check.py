import json
import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "scripts",
    "answer_check.py",
)

BRIEF = """### The retry limit cuts off the nightly sync job

**What this is.** `retry.py` retries failed network calls.

**Ask:** Should I raise the retry cap from 3 to 10?
**Recommendation:** Raise it. The sync job needs 10 tries.
"""
QUESTION = "I found two retry loops. Which one should I delete?"
REPORT = """Status: the scan finished.

- 12 files matched.
- 1 match looks false.

Decision for you: do you want that false match to stay visible?
"""
FENCE = """The regex is below.

```python
pattern = re.compile(r"colou?r?")  # does this match?
```

The scan is done."""


class AnswerCheckTest(unittest.TestCase):
    def run_hook(self, text, transcript=None, active=False):
        data = {"last_assistant_message": text, "stop_hook_active": active}
        if transcript is not None:
            with tempfile.NamedTemporaryFile("w", suffix=".jsonl", delete=False) as f:
                f.write("\n".join(json.dumps(e) for e in transcript))
            data["transcript_path"] = f.name
            self.addCleanup(os.unlink, f.name)
        out = subprocess.run(
            [sys.executable, SCRIPT], input=json.dumps(data),
            capture_output=True, text=True,
        )
        self.assertEqual(out.returncode, 0)
        return out.stdout.strip()

    def assertBlocks(self, out):
        self.assertEqual(json.loads(out)["decision"], "block")
        self.assertIn("devflow:answer-with-context", json.loads(out)["reason"])

    def test_brief_passes(self):
        self.assertEqual(self.run_hook(BRIEF), "")

    def test_plain_question_blocks(self):
        self.assertBlocks(self.run_hook(QUESTION))

    def test_report_ending_in_decision_blocks(self):
        self.assertBlocks(self.run_hook(REPORT))

    def test_question_mark_in_code_fence_passes(self):
        self.assertEqual(self.run_hook(FENCE), "")

    def test_skill_ran_this_turn_passes(self):
        turn = [
            {"type": "user", "message": {"role": "user", "content": "go"}},
            {"type": "assistant", "message": {"content": [
                {"type": "tool_use", "name": "Skill",
                 "input": {"skill": "devflow:answer-with-context"}}]}},
            {"type": "user", "message": {"content": [
                {"type": "tool_result", "content": "ok"}]}},
        ]
        self.assertEqual(self.run_hook(QUESTION, turn), "")

    def test_skill_ran_in_earlier_turn_still_blocks(self):
        turn = [
            {"type": "assistant", "message": {"content": [
                {"type": "tool_use", "name": "Skill",
                 "input": {"skill": "answer-with-context"}}]}},
            {"type": "user", "message": {"role": "user", "content": "next"}},
        ]
        self.assertBlocks(self.run_hook(QUESTION, turn))

    def test_stop_hook_active_never_blocks_twice(self):
        self.assertEqual(self.run_hook(QUESTION, active=True), "")


if __name__ == "__main__":
    unittest.main()
