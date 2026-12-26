---
'@patricktabar/redrick-react': minor
---

Button: the gradient fill is a glass capsule.

`emphasis='gradient'` now reads as the inset capsule of the reference: the tone at step 9 under a hair
of black at the top, a bright rim mixed from the same step (`color-mix(in oklab, mid 45%, white)`), a
glow inside the bottom edge, and a breath of the neighbouring family at the top right. The three-family
idea stays — accent into info, danger into warning, success into info, warning into danger, neutral into
a lighter neutral — but now the families read as depth instead of two corners.

Ink flips by scheme (`--rdk-gradient-on` is `neutral-1`). Measured on the rendered sheet at 2×, white on
the capsule floor never drops below 6.3:1 (accent 6.83, neutral 6.34, danger 10.79); dark-scheme ink
clears 5.5:1 on every tone. Step 9 stays the ceiling for a light stop.
