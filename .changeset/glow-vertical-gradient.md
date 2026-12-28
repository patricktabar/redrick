---
'@patricktabar/redrick-react': patch
---

The glow effect is a vertical gradient that follows the element's shape.

`data-rdk-fx="glow"` painted a `radial-gradient(closest-side)` in the band outside the element: in a non-square box that is an ellipse, so the light peaked at the middle of the sides and missed the corners and the halo read as an oval lying under the card. It is now a top-to-bottom `linear-gradient` — constant across the inline axis — masked to the same band, so the halo follows the element's own rounded rectangle: brightest above, gone by the middle, the same on both sides, and subtle (45% of `--rdk-fx-color` at the top, blurred at 1.25× `--rdk-fx-blur`). The pseudo sits behind the element's fill (`z-index: -1`) so the blur no longer tints the top edge of an opaque surface.

Put the attribute on the rounded surface itself: the halo inherits its `border-radius`. The Effects story now does that in both the overview and the in-context card.
