---
title: InfoState
---

# InfoState

The screen's answer when there is nothing to show: empty, broken, or waiting.

<Canvas name="Playground" family="info-state" />
<!-- controls: Playground -->

## One component, three states

| State | Tone | What the copy does |
| --- | --- | --- |
| empty | `neutral` | says how to fill it |
| error | `danger` | says what broke and the way out |
| not yet | `pending` | says what will arrive and what to do meanwhile — dashed, muted, never hidden |
| waiting | `accent` | says who or what it is waiting for |

Three implementations of this layout drift into three vertical rhythms and three different button gaps.

## Rules

- **The measure is 42ch**, centred, with the padding from the size ladder — not the container's width.
- **One primary action.** A state offers a way out; two primaries is a fork, and the reader paused for a reason.
- **The description explains, it does not apologise.** "The registry rejected the token" is usable;
  "Something went wrong" is not.
- **`icon` is decoration.** It is `aria-hidden`; anything it meant is in the title.
