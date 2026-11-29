---
'@patricktabar/redrick-themes': patch
---

A generated theme now restates the tokens derived from the three scales (`--rdk-space-*`,
`--rdk-radius-*`, `--rdk-font-size-*`, `--rdk-icon-size-*`) with the theme's factors applied. Those
tokens are resolved where they are declared — on `:root` — so setting `--rdk-scale-radius` alone had no
effect on an element that inherits the already-resolved value: Density, Radius and Type scale changed
nothing in the studio canvas, and the exported CSS carried the same defect for any theme scoped to a
subtree. `redrick-themes` now reads the built token list from `@patricktabar/redrick-tokens` to derive
them, so the two packages cannot drift.
