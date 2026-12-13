---
'@patricktabar/redrick-react': minor
---

`ThemeToggle`'s three glyphs are now one family, and the control takes `icons` and `labels` overrides.

System was a filled half-disc with square corners, light a thin ring, dark a crescent: three stroke weights and
three fills in a row, reading as three components instead of three states of one.

- **One grid, one weight.** All three are drawn on the kit's 16-unit icon grid, inscribed in a 12-unit box, with a
  single 1.5px stroke (1.714 units at the 14px the control renders), one `stroke-linecap`, one `stroke-linejoin`,
  no fill. The stroke is set once on the `<svg>`; it cannot drift between states.
- **Light** is a circle with eight rays; **dark** is a crescent whose outer arc is the circle the rays end on
  (r=6); **system** is a screen and its stand, 12 units wide like the other two.
- They are drawn for 14px, the size the control actually renders — a 24-unit outline shrunk to a third turns its
  rays and its stand to mush.

`icons?: { light?, dark?, system? }` and `labels?: { … }` replace a state at a time: pass `icons.light` and light
alone changes. Both are optional — with neither, the rendered markup is byte-for-byte the shipped one — and every
`labels` key is now optional, so a product renaming one word keeps the rest of the defaults.
