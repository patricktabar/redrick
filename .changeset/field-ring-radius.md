---
'@patricktabar/redrick-react': patch
---

The focus ring follows the field's corner, and a picker's rows follow the surface's.

Two curves were disagreeing. The ring was an `outline` with a 1px offset: Chrome draws that corner on its own
radius, so on an 8px control the ring looked tighter than the border it was framing — visible on the ComboBox,
where the field sits right above the popover. It is now the border colour plus a 1px shadow, which inherits
`border-radius` exactly. Applied to every field family — text, date, search, number, select, combo box — because
the same recipe was in all of them.

Second: a ComboBox row carried `--rdk-radius-sm` (4px) inside a 12px popover with 4px of padding, so the row's
corner and the surface's corner disagreed. It takes `--rdk-radius-inset-surface` (8px) now, the same value Select
already used, and both popovers clip their children so a row can never paint into the surface's corner.
