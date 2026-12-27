---
'@patricktabar/redrick-react': patch
---

Tooltip: the house caret is one ray of the star, softened — not the star.

`arrow='star'` drew a five-point star under the bubble; it read as a badge glued to the tooltip rather
than as a pointer. The caret is now a single ray of that star, fitted to the reference tail's silhouette
(two captures, 46 × 26 and 53 × 26): 20 × 10, curves only — the base leaves the bubble edge on a
horizontal tangent (a cubic fillet, no corner), the sides sweep inward on a quadratic, and the point is a
quadratic rather than an apex. Width profile against the reference: 0.014 rms across the height.

The arrow gap follows the ray's drawn height (10px instead of 19px for the 24px star box), so the point
meets the trigger. `rounded` and `wedge` are unchanged.
