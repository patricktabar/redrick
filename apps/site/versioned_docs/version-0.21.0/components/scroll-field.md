---
title: ScrollField
---

# ScrollField

A number chosen by scrolling — the wheel, not the keyboard.

<Canvas name="Playground" family="scroll-field" />
<!-- controls: Playground -->

## Why a wheel

For a bounded range with a step — minutes, degrees, weight in 5s — a selector is faster than a text field and
impossible to get wrong: you cannot type `7` where the maximum is `6`. Composing two of them is the pattern
the component exists for (minutes + seconds, hours + minutes).

## One state, two readings

| For the eye | For assistive technology |
| --- | --- |
| a snap-scrolling list, 32px rows, masked top and bottom | `role="spinbutton"`, one tab stop |
| the row in the middle is the value | `aria-valuenow`, `aria-valuetext="60 s"` |
| neighbours fade | arrows change the value |

The list and the spinbutton are the same number. Nothing is drawn that is not in `aria-valuenow`.

## Rules

- **`step` is a promise.** 0–120 by 5 is a wheel; 0–120 by 1 is 121 rows and a different component.
- **`digits` sizes the column**, it does not pad the number.
- **Keyboard is not a second-class path**: `ArrowUp`/`ArrowDown` change the value and scroll the wheel.

## Not yet

- **Looping.** M3 allows an infinite list (0–59 wrapping); this wheel stops at the ends.
- **Drag inertia.** The list scrolls and snaps; it does not throw.
