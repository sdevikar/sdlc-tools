---
name: answer-with-context
description: >
  Formats every reply that asks the user to decide, confirm, choose, or answer
  as a self-contained brief: what the thing is first, then the ask and the
  recommendation, then the context in short, headed sections in a fixed order.
  TRIGGER before ANY such reply, and before every AskUserQuestion call:
  findings that need a verdict, review items, design choices, "should I",
  "which option", "do you want", "I found", "the issue is", or any question to
  the user. Also TRIGGER when a status report ends with a decision or a
  question. Bad: a report that ends "Decision for you: do you want that false
  match to stay visible?" with no brief. Good: the same report, then a brief
  with What this is, Ask, and Recommendation.
---

## What this skill does

The user reads each reply cold. They did not read the files you read, the docs
you found, or the earlier turns. This skill gives each decision a brief they
can answer from that reply alone.

The brief has a fixed order and a fixed size. "What this is" comes first, so the
user knows the subject before the question. The ask and the recommendation
follow, so the user can answer at once. The rest of the context follows, under
headings, so the user can skim it and skip what they know.

A status report that ends with a decision or a question needs a brief too.
Write the report first. Then add the brief for each decision at the end. A
Stop hook (`scripts/answer_check.py`) blocks once when the reply asks the user
to decide and has no **Ask:** and **Recommendation:** lines.

---

## The format

Write one block per decision:

```markdown
### <the decision, in plain words>

**What this is.** <at most 3 sentences: the component, file, or step, and why it exists>

**Ask:** <what you need from the user, one sentence>
**Recommendation:** <your pick and why, one sentence>

**What happens today.** <at most 3 sentences: one concrete input and its result>
**Evidence.** <one file:line, log line, or command output>

| Option | Cost |
|---|---|
| <option, with the change it makes> | <what it costs> |
```

- The reply starts at the first `###` line and ends at the last table.
- Each bold label starts its own line.
- A proposed change goes in its option's row, not in a section of its own.
- If a part does not apply, write one line that says why.
- Something you plan to do without asking is a decision too. Give it a block.

### More than one decision

Write one block per decision, separated by `---`. Each block stands alone: it
states its item in full, not as a number or a pointer to another block. Put
the most blocking decision first.

### AskUserQuestion

The dialog can hide the text above it. Put the "What this is" sentence first in the
question itself. Put each option's cost in its description. List your pick
first and mark it `(Recommended)`.

---

## Writing rules

- Say what a thing is and why it exists before you state its rule.
- One idea per sentence, about 20 words at most.
- Plain, common words and active voice.
- Name things by what they are, not by labels from the session.
- Quote one line of tool output as evidence, not the whole output.

---

## Self-check

Read the reply as someone who never saw this session. If a line makes them ask
"what is that?", add the missing sentence to "What this is".

---

## Example

Unclear (a status report that ends with a question):

> The scan finished. 12 files matched and 1 match looks false. Do you want that false match to stay visible?

Clear (for a different decision):

> ### The retry limit cuts off the nightly sync job
>
> **What this is.** `retry.py` retries failed network calls. A cap stops a caller from retrying without end.
>
> **Ask:** Should I raise the retry cap from 3 to 10?
> **Recommendation:** Raise it. The sync job needs 10 tries, and the other callers already set 3 or fewer.
>
> **What happens today.** The nightly sync job asks for 10 tries. The cap cuts it to 3, so the job fails on a slow night.
> **Evidence.** `retry.py:40`: `max_attempts = min(requested, 3)`
>
> | Option | Cost |
> |---|---|
> | Raise the cap to 10 | A broken caller can retry longer before it fails |
> | Keep the cap and retry the sync job outside `retry.py` | A second retry loop to keep in sync with the first |
