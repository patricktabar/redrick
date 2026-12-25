---
'@patricktabar/redrick-react': minor
---

color-picker: formats, alpha, and swatches that know which token they are

The picker stopped being a hex widget with a pretty panel. Three additions, one shape:

**The field writes one format and reads four.** `format` on `ColorPicker.Root` takes `hex`, `rgb`,
`hsl` or `oklch`. React Aria's `ColorField` cannot do this — with no `channel` it is hex-only, and
`channel` selects a channel of a colour space, not a format — so the field is ours now: the same label,
input and invalid state, plus a parser. `parseColorInput` accepts hex (`#rgb` through `#rrggbbaa`),
`rgb()/rgba()` in both the comma and the space-and-slash syntax, `hsl()` and `oklch()`. The last two are
converted to `rgb()` before React Aria sees them, because its parser reads hex and `rgb()` only; the
colour object is identical whichever way the value was typed. What cannot be parsed is refused —
`aria-invalid`, the colour does not move — and blurring throws the draft away.

**Alpha is a prop, not a philosophy.** `alpha` turns the channel on: the field writes `rgb(186 69 70 /
0.55)` or `#ba45468c`, and the popover grows an alpha track over a checkerboard. It also changes what the
contrast readout means, so that readout now composites the colour onto `bg-canvas` before measuring it
and says `· composited` when it did. Measuring a translucent colour's raw channels would report a ratio
nobody can see.

**`swatches` carries token identity.** `TokenSwatch = { value, token?, ramp?, step?, label? }` replaces the
`presets` list. Swatches sharing a `ramp` are grouped under it — the group label appears only when there
is more than one ramp — and the panel answers the question a generic picker cannot: the value *is*
`color.accent.9`, or it is `not a token — free value`. A translucent colour never counts as a token, even
when its hex matches one, because what you see is the composite.

`ColorPicker.Readouts` is the row for `Value` and `Contrast` on two lines: an `oklch()` string and a
verdict do not fit side by side in a 248px panel. `Value` complements the field — OKLCH normally, the hex
when the field already writes OKLCH.

`alphaLabel` and `swatchesLabel` are props for the same reason every other string is: a product that
does not speak English should not inherit ours.
