---
'@patricktabar/redrick-react': patch
---

Button: a gradient fill is the tone's own ramp, and the sheen stops tiling into the border.

`emphasis='gradient'` keyed its fill on `data-rdk-gradient`, an attribute that on a surface already
means a decorative wash (`accent | aurora | mesh | scrim`). Two of the five tone names collided with it:

- `tone='accent'` matched the wash rule — a pale accent surface with dark ink instead of a saturated
  fill with white;
- `tone='neutral'` matched nothing and fell through to the accent stops, so a neutral control came out
  red.

The fill now lives in the button, keyed on `data-tone`, as step 10 into step 11 of that tone's ramp —
the same pair for neutral, accent, danger, success and warning. `data-rdk-gradient` on a button no
longer reaches the wash.

Also fixed, same root:

- a 1px band on the bottom and right edge of every filled button. A background image is sized to the
  padding box and repeated, so with a transparent 1px border the next tile's first stop filled the
  border strip — on a soft accent button the last row measured `rgb(230,227,226)` against a fill of
  `rgb(241,238,237)`. The sheen and the gradient now paint one tile of the border box.
- a gradient button lost its fill on hover: the hover rule set the `background` shorthand, which resets
  `background-image`. It sets `background-color` now.
