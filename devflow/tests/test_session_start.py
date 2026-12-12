import json
import os
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "scripts", "session_start.py")
MAP = os.path.join(ROOT, "references", "workflow-map.md")


def run(cwd, *args):
    out = subprocess.run(
        [sys.executable, SCRIPT, *args], input=json.dumps({"cwd": cwd}),
        capture_output=True, text=True,
    )
    return out.returncode, out.stdout.strip()


class SessionStartTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = os.path.realpath(self.tmp.name)
        subprocess.run(["git", "init", "-q", "-b", "feat/x", self.repo], check=True)
        os.makedirs(os.path.join(self.repo, ".devflow", "handoffs"))

    def tearDown(self):
        self.tmp.cleanup()

    def write(self, rel, text):
        with open(os.path.join(self.repo, ".devflow", rel), "w") as f:
            f.write(text)

    def output(self):
        code, out = run(self.repo)
        self.assertEqual(code, 0)
        return json.loads(out)

    def test_map_is_short(self):
        with open(MAP) as f:
            self.assertLessEqual(len(f.readlines()), 40)

    def digest(self):
        text = self.output()["hookSpecificOutput"]["additionalContext"]
        with open(MAP) as f:
            head = f.read().strip()
        self.assertTrue(text.startswith(head))
        return text[len(head):]

    def roadmap(self, goal="Ship it.", constraints="- No GUI."):
        self.write("ROADMAP.md",
                   f"# Roadmap: demo\n\n## Goal\n\n{goal}\n\n## Constraints\n\n{constraints}\n\n"
                   "## Phases\n\n### v1: Core\n\n- Secret line one.\n\n### v2: Polish\n\n- Secret line two.\n")

    def test_no_roadmap_offers_roadmap(self):
        data = self.output()
        self.assertIn("offer /devflow:roadmap once", self.digest())
        self.assertNotIn("systemMessage", data)

    def test_roadmap_digest(self):
        self.roadmap()
        digest = self.digest()
        for part in ("# Roadmap (.devflow/ROADMAP.md)", "Goal:\nShip it.",
                     "Constraints:\n- No GUI.", "Phases: v1: Core, v2: Polish."):
            self.assertIn(part, digest)
        self.assertNotIn("Secret line", digest)

    def test_long_sections_are_cut(self):
        self.roadmap(constraints="\n".join(f"- line {i}" for i in range(10)))
        digest = self.digest()
        self.assertIn("- line 7\n(more in the file)", digest)
        self.assertNotIn("line 8", digest)

    def test_phase_status_and_untagged_cards(self):
        self.roadmap()
        card = ("  - id: {}\n    title: x\n    lane: {}\n    priority: 1\n"
                "    status: {}\n    tags:\n{}")
        tags = lambda *t: "".join(f"      - {x}\n" for x in t)
        self.write("kanban.yaml", "entries:\n" + "".join([
            card.format("none", "Not Started", "0/8 tasks", tags("mvp", "v1")),
            card.format("some", "In Progress", "6/8 tasks", tags("mvp", "v1", "v2")),
            card.format("shipped", "Archived", "archived", tags("mvp", "v1")),
            card.format("later", "Not Started", "idea", tags("mvp", "v2")),
            card.format("extra", "Not Started", "idea", tags("nice-to-have")),
            card.format("bare", "Not Started", "proposal written", ""),
            card.format("lost", "Not Started", "idea", tags("mvp")),
        ]))
        digest = self.digest()
        self.assertIn("Phases: v1: Core, v2: Polish.\n"
                      "v1: 1/3 done, 1 in progress (some 6/8 tasks)\n"
                      "v2: 0/1 done\n"
                      "Cards with no bin or phase tag: bare, lost.", digest)

    def test_handoff_pointer(self):
        self.write("handoffs/handoff_feat-x_20261112-1400.md",
                   "---\nbranch: feat/x\nstatus: in-progress\nsummary: Hook works.\n"
                   "next: Write the tests.\n---\n")
        data = self.output()
        self.assertNotIn("systemMessage", data)
        code, band = run(self.repo, "--band")
        self.assertEqual(band.splitlines(), [
            "Last session: Hook works.",
            "Next: Write the tests.",
            "Handoff: .devflow/handoffs/handoff_feat-x_20261112-1400.md. "
            "Run /devflow:pickup to continue.",
        ])
        self.assertTrue(data["hookSpecificOutput"]["additionalContext"]
                        .endswith(band))

    def test_no_devflow_folder_prints_nothing(self):
        os.rmdir(os.path.join(self.repo, ".devflow", "handoffs"))
        os.rmdir(os.path.join(self.repo, ".devflow"))
        self.assertEqual(run(self.repo), (0, ""))

    def test_outside_git_repo_prints_nothing(self):
        with tempfile.TemporaryDirectory() as plain:
            self.assertEqual(run(plain), (0, ""))


if __name__ == "__main__":
    unittest.main()
