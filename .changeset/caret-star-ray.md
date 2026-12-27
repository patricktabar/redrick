---
'@patricktabar/redrick-react': patch
---

Tooltip: the house caret is one ray of the star, softened — not the star.

`arrow='star'` drew a five-point star under the bubble; it read as a badge glued to the tooltip rather
than as a pointer. The caret is now a single ray of that star, drawn the way a system tooltip's tail
sits: the base leaves the bubble edge horizontally (a fillet, no corner), the sides curve down, and the
point is a quadratic rather than an apex — 14 × 11, drawn in curves with no straight segment.

The arrow gap follows the ray's drawn height (11px instead of 19px for the 24px star box), so the point
meets the trigger. `rounded` and `wedge` are unchanged.
