---
title: Commit
---

# Commit

A commit as one card: what it says, who made it, when, and which files it touched.

<Canvas name="Playground" family="commit" />
<!-- controls: Playground -->

## When a commit is the news

While an agent is still working, its edits read better as [`Trace`](/docs/components/trace) lines, one
per file. `Commit` is for the end of a task, or a short history of what one task left behind: the reader sees
the message, the files and the counts without opening git.

## The message is the heading

It is what a reader scans for, so it is an `h4` and it truncates. The hash is a fact beside it, shown as
seven characters — and the copy button takes the full forty, because a short hash is not a commit.

## Statuses

| `status` | Letter | Tone |
| --- | --- | --- |
| `added` | A | success |
| `modified` | M | accent |
| `deleted` | D | danger |
| `renamed` | R | warning |

Git's other states (copied, type changed) map to the nearest of these four. A count of `0` renders nothing,
which is why a renamed file shows no line numbers.

## Time

`date` is a `Date` and the component renders a relative time with `Intl.RelativeTimeFormat`, `en-US` by
default: a fixed locale keeps the server and the browser in agreement, and `locale` overrides it.
