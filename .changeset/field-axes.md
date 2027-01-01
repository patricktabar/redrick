---
'@patricktabar/redrick-react': minor
---

Every filled field control now carries the shared sheen (`data-rdk-sheen='true'`): plain TextField control, TextArea, DateField, TimeField, NumberField, SearchField, TagsInput, TokenField, PinInput, DatePicker, DateRangePicker, ColorPicker, PromptInput, CodeEditor, and the Select/ComboBox/SelectPanel triggers and groups, with one sheen inside groups.

Single-line field families take `shape: 'rounded' | 'pill'` (default `rounded`) and `surface: 'solid' | 'glass'` (default `solid`): SearchField, TextField, Select/ComboBox triggers, NumberField, DateField, TimeField and PromptInput; TextArea and CodeEditor are unaffected. `shape` travels to the clear button and addons but not tags/chips. Glass uses the existing glass trio and `--rdk-blur-surface` with the solid `--rdk-color-bg-surface` fallback under `@supports not (backdrop-filter: blur(1px))`, keeps solid ink and a visible focus ring, and publishes `data-shape` / `data-surface` on the field root plus `data-rdk-field-glass` on the painted control.
