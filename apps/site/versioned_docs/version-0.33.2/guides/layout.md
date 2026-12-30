---
title: Layout
---

# Layout

There is no grid system in Redrick. There is a space scale, a set of surfaces, and a handful of rules about how they nest — layout belongs to the application.

## The primitives you get

| Token group                         | Use                                                    |
| ----------------------------------- | ------------------------------------------------------ |
| `--rdk-space-*`                     | every gap, padding and inset; multiplied by density    |
| `--rdk-radius-control` / `-surface` | one radius for controls, one for surfaces              |
| `--rdk-elevation-*`                 | three levels; a surface picks one, not a custom shadow |
| `--rdk-z-index-*`                   | only overlays get one                                  |

## Rules

- Space between siblings is `gap`, not margins on children. Margins collapse and fight each other.
- A card is a surface plus padding; do not invent a second border radius for it.
- Page gutters: `--rdk-space-400` on mobile, `--rdk-space-800` from the `md` breakpoint.
- Content width is a reading measure, not a percentage: cap prose at ~72ch.
- Nesting a scroll area inside a scroll area is a trap; scroll the innermost region only.
