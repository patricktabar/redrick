---
'@patricktabar/redrick-react': patch
---

Every field control resets the native widget appearance, so a TextField no longer shows the browser's inset shadow on its fill.

`appearance: auto` lets Safari and Firefox draw their own `<input>` bezel — an inset shadow on the field background — even when the border and background come from the tokens. A Select trigger is a `<button>` and was already flat, so the TextField looked shadowed next to it; Chromium hides the difference. `base.css` now sets `appearance: none` once for every field control: text field (control, group, multiline), select trigger, combobox, number, date, time, datepicker, search, pin, prompt, tags input, token field, editable, colour picker. The field surface is the same in every browser and every family.
