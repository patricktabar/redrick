---
title: Trace
---

# Trace

What the agent did, one line per step, each opening onto what it returned.

<Canvas name="Steps" family="trace" />
<!-- controls: Steps -->

## Three variants, one geometry

| `variant` | Shape | For |
| --- | --- | --- |
| `steps` | a list of calls, each foldable | the work an agent did before answering |
| `plan` | the same list, under a counted summary | a job the agent intends to do, with progress |
| `reasoning` | one quiet italic line | the model's own thinking |

`chain-of-thought` is not a family: it is `Trace` plus `CodeBlock` for the outputs, documented as a pattern.

## Details, not a custom disclosure

A step with output renders a native `<details>`. That buys keyboard support, `aria-expanded`, find-in-page
inside a closed step, and printing — four things a hand-rolled disclosure gets wrong first.

## Status is a shape and a word

`pending` dims the line, `running` shows a pulse, `error` turns it red with a warning glyph, `done` gets a
check. The **title carries the tense** — "Searching…" while running, "Searched…" when done — because a
screen reader never sees the pulse.

## Time

`meta` is for a duration, a line count or a file count. It sits at the end of the line and never wraps.

## Not yet

- **Live region.** A new step is not announced; the app owns that, since it knows when work starts.
- **Parallel steps.** The list is linear; a fan-out of tool calls needs grouping by parent.
