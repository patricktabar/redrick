---
'@patricktabar/redrick-react': patch
---

Checkbox and Radio take the 44 px touch floor on a coarse pointer.

Under `@media (pointer: coarse)` the family root (the clickable label) gets `min-block-size` and `min-inline-size` from `--rdk-space-touch-floor`, with the box/circle centred and its 14/16/20 px size unchanged. Desktop is untouched; a touch table row or short radio label can grow to 44 px, which is the floor documented in the Accessibility guide.
