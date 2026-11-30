---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-tokens': patch
---

Selected and disabled states read as states instead of tints:

- A `ToggleButtonGroup` is a track (`bg-inset`, 2px inset) with the selected segment on `bg-surface`
  plus the surface elevation, so a segmented control is legible at a glance. Buttons gained
  `--rdk-button-shadow` for that lift.
- Untoned tags use `tone.neutral.border-quiet`, matching their toned siblings in the same row.
- Disabled controls render at 65% instead of 50% opacity, which keeps the label above 4.5:1 while the
  mark stays muted.
- `space.field-gap` is 8px (was 6), the same step as `control-y`.
