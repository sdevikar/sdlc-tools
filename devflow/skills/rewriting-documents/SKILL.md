---
name: rewriting-documents
description: >
  Writes a revised plan, spec, design, proposal, or README as a fresh,
  self-contained document. TRIGGER when the user asks to revise, update,
  refine, rewrite, or make a new version of such a document, or to fold
  decisions from a discussion or Q&A into one, especially a document that a
  new session or agent will read. Not for handoffs, changelogs, or decision
  logs, which are records by design.
---

## What this skill does

A revised document describes the current intended state. It reads as the
first and only version. A new session or agent reads it with no other
context: not the chat, not the prompt, not the old version. History lives in
git, the handoff, or a decision log.

## What the output is

- One file, written whole with the Write tool, at the same path as the old
  version unless the user names a new one.
- The document's existing headings. With no structure yet: Goal, Facts,
  Design, Open items, Out of scope.
- Each fact has a source: `file:line`, command output, a doc URL, or
  "Project owner" for a fact the user stated.
- Each statement says what is true or planned now. Reasons are fine.
  Provenance (when, who, what it replaced) is not.
- An unconfirmed decision has one marker: `Tentative — needs <what confirms it>`.
- All sections agree. A decision updates every place it touches, including
  Open items and Out of scope.
- A reader who never saw the chat, the prompt, or the old version understands
  every sentence.

## Procedure

1. Read the whole current document. List the new inputs: decisions and
   corrections.
2. For each topic, write down its final value.
3. Write the document from the top. Keep an old sentence only if it is still
   true and still needed.
4. If the user asks for a record of decisions, write it to the handoff
   (`devflow:handoff`) or to `<doc>-decisions.md` next to the document.
5. Run the check below. Fix each hit that is history.
6. If a new session or agent will read the document, give only the file to a
   fresh subagent. Ask it to list each sentence it cannot understand without
   other context. Fix those sentences.
7. Reply with what changed, in 3–5 bullets. If an older version remains at
   another path, name it and offer to delete it.

## Check

```bash
grep -nEi 'previous|prior|earlier|revised|superseded|no longer|first plan|changes to|discussion|confirmed 20|you asked|the user|concern [0-9]|\bQ[0-9]' <file>
```

A hit is history if it names a past version, the date of a talk, a question
number, or who asked. A hit that compares two designs is fine.

## Common mistakes

| Mistake | Fix |
|---|---|
| One Edit per Q&A answer: sentences tacked onto table cells, a new section at the end | One Write of the whole file after the decisions settle |
| Title "Revised plan", a section "Review of the first plan" | The title names the subject. The review goes in the chat reply |
| "Confirmed 2026-12-02" as a fact's source | Name the evidence, or "Project owner" |
| "(concern 3)" pointing at the user's prompt | State the concern itself |
| A new section contradicts Out of scope | Update every section the decision touches |
