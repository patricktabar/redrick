---
title: PinInput
---

# PinInput

A one-time code: six slots, one field.

<Canvas name="Playground" family="pin-input" />
<!-- controls: Playground -->

## One input, not six

Six inputs look tidy and behave badly. Each one is a separate field to a screen reader, a paste lands in
exactly one slot, and the backspace rule — skip empty? clear filled? — becomes yours to invent. Redrick
paints six slots over **one** real input: the caret, the selection, the paste and the announcement stay
native, the slots are decoration (`aria-hidden`).

| Behaviour | Where it comes from |
| --- | --- |
| paste `123456` | the browser's paste, sanitised and clamped |
| backspace | the browser, one character at a time |
| arrows, Home, End | the browser |
| `autocomplete="one-time-code"` | iOS and Android autofill |

## Rules

- **`type='numeric'`** strips everything but digits; use `text` for alphanumeric codes.
- **`onComplete` fires once** per filled length, not on every keystroke — the difference between an
  API call and six of them.
- **A label is required** in practice: without `label`, pass `aria-label`. A code field with no name is
  a puzzle, and screen readers say so.

## Not yet

- **Masking** (`type='password'`-style dots). A code is usually read aloud back to you; masking it helps
  nobody.
- **Separators** for grouped codes (`123-456`). Use `length={6}` and format on submit.
