---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-themes': minor
---

**The default theme is red.** `redrick-light` and `redrick-dark` are generated from `#6f6764` (warm grey)
and `#cc2936` (vermilion) instead of violet-grey and indigo: accent `#c33a3f` light and `#e25858` dark,
ink `#13100f`, and 5.1:1 on the accent. Nothing consumes the packages yet, so this is a visual change, not
a migration — but every screenshot, `DESIGN.md` and preset in `apps/` moves with it.

**Surfaces take a cast from the accent.** `synthesizeScale` accepts an optional `SurfaceTint`; the theme
generator passes the accent hue, leans the whole neutral ramp 35% toward it and adds chroma to the first
four steps. Redrick's page becomes `#fef3f0` with `#fffbfa` cards; Kanagawa's surfaces come out cool
blue. Borders lean with the surfaces, because a pink card beside a violet border reads as two greys.
