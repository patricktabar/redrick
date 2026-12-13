---
'@patricktabar/redrick-react': patch
---

`ColorPicker.Trigger` now opens `ColorPicker.Popover`.

React Aria 1.22's `ColorPicker` is a state provider and nothing more — its props are
`StatelyColorPickerProps & SlotProps` and it renders the colour/area/slider/field/swatch contexts, with
no `DialogTrigger` inside it. The trigger was therefore a plain `<button>` that no popover had been
introduced to: on the built docs, `aria-expanded` was absent before **and** after a click and the
`[role=dialog]` count stayed at 0. `Root` now owns the pair — open state, the trigger ref, the ids — so
the trigger reports `aria-expanded`, and the popover is anchored to it and named by it
(`aria-labelledby`). Measured on the same page after the fix: `aria-expanded="false"` → `"true"` on click,
one `role="dialog"` element at 122 × 257px, presets at 24 × 24, and Escape returns both to closed.

Wrapping the whole family in a `DialogTrigger` would have been shorter but wrong: its `PressResponder`
reaches every pressable in the subtree, so the preset swatches inside the popover would have fired the
trigger's `onPress` as well. Picking a preset now leaves the popover open.

Two defects in the docs examples only became visible once the popover could mount, and are fixed with it:
`ColorArea` asked for `saturation`/`lightness` and `ColorSlider` for `hue` on an RGB value, which throws
`Unknown color channel` — both now run in `colorSpace='hsb'`; and `ColorSwatchPickerItem` renders the
swatch it is handed rather than making one, so each story item now carries a `ColorPicker.Swatch` (the
preset row was three 0 × 0 empty boxes).
