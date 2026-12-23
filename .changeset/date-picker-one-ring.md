---
'@patricktabar/redrick-react': patch
---

A composed DatePicker paints one focus ring, on the field container.

The group's `:focus-within` rule set the border colour and a 1px box-shadow, and the input inside it kept
its own `:focus-within` box-shadow from `date-field.css` — the suppression rule beside it cleared only
`outline`, so a focused picker drew a 1px square ring inside the group's rounded one. The group now clears
the input's box-shadow and border colour too, the same shape `text-field.css` already used. A standalone
DateField (no group around it) is its own control and keeps its ring.
