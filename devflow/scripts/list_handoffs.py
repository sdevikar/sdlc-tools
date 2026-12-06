#!/usr/bin/env python3
"""List all open handoffs sorted newest-first.

Prints a JSON array of objects: {path, name, summary, branch}.
"Open" means status != done. No branch filter — lists all branches.
On any error prints [] and exits 0.
"""

import json
import os
import re
import subprocess
import sys

NAME_RE = re.compile(r"^handoff_.+_(\d{8}-\d{4})\.md$")


def git(cwd, *args):
    out = subprocess.run(
        ["git", *args], cwd=cwd, capture_output=True, text=True, check=True
    )
    return out.stdout.strip()


def frontmatter(path):
    with open(path, encoding="utf-8") as f:
        if f.readline().strip() != "---":
            return {}
        keys = {}
        for line in f:
            if line.strip() == "---":
                return keys
            key, sep, value = line.partition(":")
            if sep:
                keys[key.strip()] = value.strip()
    return {}


def main():
    root = git(os.getcwd(), "rev-parse", "--show-toplevel")
    folder = os.path.join(root, ".devflow", "handoffs")
    if not os.path.isdir(folder):
        print("[]")
        return

    rows = []
    for name in os.listdir(folder):
        if not NAME_RE.match(name):
            continue
        path = os.path.join(folder, name)
        fm = frontmatter(path)
        if fm.get("status") == "done":
            continue
        rows.append({
            "path": path,
            "name": name,
            "summary": fm.get("summary", ""),
            "branch": fm.get("branch", ""),
            "mtime": os.path.getmtime(path),
        })

    rows.sort(key=lambda r: r["mtime"], reverse=True)
    for r in rows:
        del r["mtime"]
    print(json.dumps(rows))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        print("[]")
    sys.exit(0)
