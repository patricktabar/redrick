---
'@patricktabar/redrick-react': patch
---

The ActionButton centres its icon. The square rendered its icon inside the button's label box, which carries the control's
line-height, and an inline SVG in a line box sits on the text baseline — leaving the descender space empty below the glyph. The
icon therefore painted 4.7px high at `xs` and 6.9px at `xl` (measured as the gap above minus the gap below, at device pixel
ratio 3), which reads as a button whose glyph has slipped.

It now asks the button for its icon slot (`isIconOnly`), which has `line-height: 0` and a block SVG, and the gap is equal at
every size: 4/4 at `xs`, 6/6 at `sm`, 8/8 at `md`, 12/12 at `lg`, 16/16 at `xl`. No CSS offset was added and nothing about the
square's box changed — the icon was in the wrong slot, not in the wrong place.

The `extended` pill is untouched: it has real text, so it keeps the icon in the leading slot.
