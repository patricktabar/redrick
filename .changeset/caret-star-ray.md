---
'@patricktabar/redrick-react': patch
---

Tooltip: the house caret is one ray of the star, softened — not the star.

`arrow='star'` drew a five-point star under the bubble; it read as a badge glued to the tooltip rather
than as a pointer. The caret is now a single ray of that star, fitted to the reference tail's silhouette
(167 × 68 → 2.46 : 1, so 22 × 9), curves only: each side is a single cubic that leaves the bubble edge
on a horizontal tangent, flares into the slope and runs tangent-continuous into the quadratic cap — no
corner at the base and none where the side meets the point. Width profile against the reference:
0.015 rms across the height.

The arrow gap follows the ray's drawn height (9px instead of 19px for the 24px star box), so the point
meets the trigger. `rounded` and `wedge` are unchanged.
