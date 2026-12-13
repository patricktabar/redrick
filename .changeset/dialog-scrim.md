---
'@patricktabar/redrick-react': minor
---

The dialog scrim is pale instead of dark: the family's hue at 30% saturation and 95% lightness, over the
blur, so the page behind grays out rather than going black. A plain `--rdk-color-overlay` is declared
first, so a browser without relative colour syntax still gets a scrim.

The corner close button moves to the panel's own padding, so the gap above it matches the gap the footer
buttons keep from the bottom edge.
