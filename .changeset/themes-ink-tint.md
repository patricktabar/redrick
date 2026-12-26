---
'@patricktabar/redrick-themes': minor
---

Themes: an `inkTint` facet, and the Studio opens at 25.

`inkTint` (0–40) mixes `accent.11` into `fg.default`, `fg.muted` and `fg.subtle` in OKLCH, so a page
belongs to its family instead of sitting in neutral ink. Only the three ink steps move: surfaces and
borders keep the neutral ramp. 0 is the default and is byte-identical to what shipped before the facet
existed, so every preset and every theme generated earlier is unchanged.

The mix keeps each step's lightness, so it inverts on its own in dark: `accent.11` is light there, and
the text warms instead of darkening. Contrast holds at every level — measured on ember at 40%, the
ceiling: 13.6:1 for `fg.default` and 7.0:1 for `fg.muted` in light, 11.8:1 and 8.9:1 in dark, against
floors of 7 and 4.5.
