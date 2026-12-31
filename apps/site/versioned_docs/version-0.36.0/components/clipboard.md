---
title: ClipboardButton
---

# ClipboardButton

Copy, and say so for a moment.

<Canvas name="Playground" family="clipboard" />
<!-- controls: Playground -->

## One implementation, one behaviour

`useClipboard` is the hook; `ClipboardButton` is the button. Both use `writeToClipboard`, which tries the
async API and falls back to a selected `textarea` — the fallback is what makes copying work inside an iframe
without `clipboard-write` and on plain http.

The "Copied" state lasts 1.6s and is announced by the accessible name change, not by a live region: a copy that
worked is not an emergency.

## Rules

- **Icon only needs a label**: pass `iconOnly` and the component keeps `aria-label` in sync with the state.
- **Do not build a second copy button.** `CodeBlock` already uses the same hook; a third implementation is a
  third behaviour.
