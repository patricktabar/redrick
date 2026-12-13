---
'@patricktabar/redrick-react': patch
---

The checkbox tick is drawn with a mask instead of a rotated L of borders.

The L was 4×8px with fixed offsets, so it neither scaled with the box nor sat in its centre: at 20px it read
as a small mark in the corner, at 14px it overflowed. The mask is centred by construction and scales with
`--rdk-checkbox-size` at any size; the indeterminate bar is now a fraction of the box instead of 2px.

The `size` control in the docs was also missing `lg`, which the stylesheet has always supported.
