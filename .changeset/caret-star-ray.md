---
'@patricktabar/redrick-react': patch
---

Tooltip: the house caret is one ray of the star, softened — not the star.

`arrow='star'` drew a five-point star under the bubble; it read as a badge glued to the tooltip rather
than as a pointer. The caret is now a single ray of that star, fitted to the reference tail's silhouette
(167 × 68 → 2.46 : 1, so 22 × 9), curves only: the base flares out of the bubble edge on a horizontal
tangent (a cubic fillet, no corner), the sides rise nearly straight on a quadratic, and the point is a
rounded cap (quadratic) rather than an apex. Width profile against the reference: 0.014 rms across the
height.

The arrow gap follows the ray's drawn height (9px instead of 19px for the 24px star box), so the point
meets the trigger. `rounded` and `wedge` are unchanged.
