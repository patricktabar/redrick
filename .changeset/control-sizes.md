---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

Every single-line form family accepts `size` (`sm` / `md` / `lg`), published as `data-size` and mapped
onto `--rdk-space-control-height-sm|md|lg` — 28 / 32 / 40px, the heights the buttons already use. It
covers TextField, TextArea, SearchField, NumberField, ComboBox, Select, DateField, TokenField,
Checkbox, Radio and Switch (the toggles scale their box or track: 14/16/20px, 28×16/36×20/44×24);
`select`'s `size` prop previously existed but changed nothing.

Inline padding stays at `--rdk-space-control-x` at all three sizes, so the box grows without the
horizontal rhythm drifting.
