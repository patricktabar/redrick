---
'@patricktabar/redrick-react': patch
---

Editable: the submit and cancel controls are square icon buttons.

`Editable.Submit` and `Editable.Cancel` were two text buttons of different widths ("Save" / "Cancel").
They are now a matching pair of square icon buttons — a check and a cross — sized from the control
ladder (24 / 28 / 32px with `size` sm / md / lg). The words stay as the accessible name: a string child
(`<Editable.Submit>Save</Editable.Submit>`) or an `aria-label` names the button, the defaults are `Save`
and `Cancel`, and a non-string child is still rendered as the content.
