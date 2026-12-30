---
'@patricktabar/redrick-react': minor
---

`DateRangePicker.Separator` part and `Button`/`ToggleButton` `align` prop.

- `DateRangePicker.Separator` renders the en dash between the two inputs as a documented part (`data-rdk-part="rdk-daterange__separator"`), defaulting to `–`; `--rdk-daterange__separator` overrides its colour (docs and story now use the part instead of a raw class).
- `Button` and `ToggleButton` accept `align?: 'start' | 'center'` (default `center`), setting `data-align` and aligning icon and label at the start for block buttons and menu triggers without an app-side CSS override.
