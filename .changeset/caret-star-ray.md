---
'@patricktabar/redrick-react': patch
---

Tooltip: the house caret is one ray of the star, softened — not the star.

`arrow='star'` drew a five-point star under the bubble; it read as a badge glued to the tooltip rather
than as a pointer. The caret is now a single ray of that star, drawn like a system tooltip's tail: the
base sweeps out of the bubble edge in two concave fillets, the sides rise into a rounded point (a
quadratic, not an apex) — 18 × 10, the reference tail's 1.8 : 1 proportion, curves only.

The arrow gap follows the ray's drawn height (10px instead of 19px for the 24px star box), so the point
meets the trigger. `rounded` and `wedge` are unchanged.
