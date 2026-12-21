---
'@patricktabar/redrick-react': patch
---

An icon-only button centres its icon.

`isIconOnly` routed its child through the label box, which carries the control's `line-height`. An inline SVG sits on that
line's baseline, so the icon was drawn about 2px above the centre of the square (measured at 28px: `-2.08px`, and the
character `⋯` was 0.9px low for the same reason — its ink box is not its layout box). The child now goes into the icon slot,
which has no line box and centres the SVG by geometry: measured offset `0`.

No API change. A `Button` with children and a label is untouched; only the `isIconOnly` branch differs, and it still needs
`aria-label`.
