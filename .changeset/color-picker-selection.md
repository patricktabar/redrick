---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-themes': minor
'@patricktabar/redrick-tokens': minor
---

color-picker: a selection token, one mark, and a panel that states its own width

`ColorPicker` gets the redesign #377 asked for, and the token it needed had no home before now.

**The token.** `--rdk-color-selection` aliases `color.fg.default` in DTCG, in the token build and in
`emit.ts`, so a scoped theme does not inherit the root's value. It is not `neutral-12`: the generator is
allowed to nudge `fg.default` for contrast, and a ring one increment away from the ink beside it is a
mistake waiting for a diff.

**One mark.** Cursors and the selected preset now share a ring plus an inner hairline, and the preset
carries a check — a shape the focus ring does not have, because in graphite `focus.ring` and `fg.default`
are the same hex and colour alone would not tell them apart. Focus keeps `--rdk-color-focus-ring`.

**The panel.** A stated 248px width with a 2:1 area and an inset ring, so the same component is not a
letterbox in one container and a portrait slab in another; the hex field stretches instead of being the
only fixed-width element; three groups (colour, numbers, presets) instead of four equally spaced
siblings; the dead `orientation` declaration is gone.

**Two readouts, computed here.** `ColorPicker.Value` prints OKLCH (read-only: the field is the editable
one) and `ColorPicker.Contrast` prints the ratio against the canvas with its WCAG verdict, from fifteen
lines of relative luminance — no colour library.

**Presets as a prop.** `presets?: { value, label }[]` on `ColorPicker.Root`, rendered by the popover
with their step and job, and bound to the picker's colour so a preset is a real choice. Alpha is out of
scope by decision: the ramps are opaque and a picker that emits alpha would produce a value the theme
cannot store.
