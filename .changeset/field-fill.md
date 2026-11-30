---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

`--rdk-color-bg-field` gives single-line controls a fill one step off the surface they sit on (light
neutral 2, dark neutral 3), so a text field, select, combo box, date field, number stepper, token field
and text area read as controls before they are focused. Previously they were white on white with a
single border. Select and combo-box triggers had also picked up the popover surface by mistake and now
use the field fill.
