---
title: Right-to-left
---

# Right-to-left

Redrick lays out with logical properties (`margin-inline-start`, `inset-inline-end`,
`text-align: start`), so setting `dir="rtl"` on `<html>` mirrors the frame, the rail, forms, tables and
overlays without component changes. Two things need attention when you ship an RTL locale.

## What flips on its own

- Layout, spacing and borders: everything written with logical properties.
- Charts: the time axis runs right-to-left and the value axis moves to the right edge. Direction is
  read from the document and re-read when `dir` changes, so a language switcher works live.
- Text alignment and start/end punctuation in components: the parts use `text-align: start`.

## What to check in your own screens

- **Directional icons.** A chevron that means "next" must mirror. Redrick's own chevrons sit inside
  components that already flip their container; icons you place yourself need
  `[dir='rtl'] .your-icon { transform: scaleX(-1) }`.
- **Numbers, dates and identifiers.** Keep them LTR inside RTL text with `dir="ltr"` on the element
  that holds a deployment id or a version, or bidi reordering will move the punctuation.
- **Mixed-direction strings.** A branch name like `feat/checkout-v2` inside an Arabic sentence needs
  `unicode-bidi: isolate` (or `dir="auto"`) or the slash may detach.
- **Charts with categorical axes.** Only time and values are mirrored; if your x-axis is categories
  the order is data order, which is usually what you want, but confirm it reads correctly.

## Trying it

The example console accepts `dir` on the root element. With it served locally:

```js
document.documentElement.dir = 'rtl';
```

The screenshot in `design-shots/console-rtl.png` is the whole console under RTL: rail on the right,
charts mirrored, no horizontal overflow.
