---
'@patricktabar/redrick-react': minor
---

Button: the soft fill keeps its hue, and the gradient travels between families.

`soft` darkened by laying `color-mix(--rdk-color-fg-default 5%, transparent)` over its fill. The
foreground ink is neutral, so the tint was greyed rather than deepened: measured on accent, the top band
carried C 0.0225 against the 0.0787 the ramp has at that lightness — 29% of the chroma. It now walks two
steps of its own ramp (5 into 3, where `--rdk-t-subtle` sits), which keeps the chroma by construction and
inverts direction on its own in dark. `soft` no longer takes the sheen at all; `solid` still does.

`gradient` was two stops of one family (10 → 11): a lightness span of 0.022 and one hue, which is a solid
with a gradient's name. It is now two families travelling across the button — the tone at 10 in one
corner, a neighbour at 9 in the other (accent → info, danger → warning, success → info, warning → danger,
neutral → its own dark end) over the tone at 9. Measured: hue 23° → 285°, lightness span 0.034, white ink
5.19:1 at its worst.

Step 9 is the lightest stop available: white ink reads 4.04:1 on step 8 and 2.69:1 on step 7, so a
gradient cannot start lighter than the fill without losing the label.
