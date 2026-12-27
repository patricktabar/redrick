---
'@patricktabar/redrick-react': patch
---

Field: one vertical rhythm for every field family.

Seven of the ten field families stacked label, control and message with `--rdk-space-100` (4px) written by
hand while the `.rdk-field` stack used `--rdk-space-field-gap` (8px), so two fields side by side in a form
sat at different heights. select, combo-box, date-field, pin-input, tags-input, token-field and
scroll-field now take the field-gap token, and their labels carry the full label-md role — line-height and
letter-spacing included, which the `.rdk-field` label already had. Measured side by side: label top 22px
in both, control top 46px and 32px tall in both, description top 102px in both.

The message under a field is one typographic role in every family too: body-sm at the body-sm line
height, margin 0, muted ink, with the error in `--rdk-color-fg-danger`. An invalid field turns its own
hint to the danger ink (`[data-invalid]` on the field root), so a consumer does not need a second element
to say what went wrong.
