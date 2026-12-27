---
'@patricktabar/redrick-react': patch
---

Tooltip: the house caret is one ray of the star, not the star.

`arrow='star'` drew a five-point star under the bubble — it read as a badge glued to the tooltip rather
than as a pointer. The caret is now a single ray of that star: a spike whose apex angle is the star's
own (36°) and whose base is the chord between the two inner vertices beside the apex, drawn 9 × 14
(35.6°) with the same 1.6px round join so the point is blunt rather than a shard. The arrow gap follows
the ray's drawn height (14px instead of 19px for the 24px star box).

`rounded` and `wedge` are unchanged.
