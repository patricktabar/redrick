---
'@patricktabar/redrick-react': minor
---

`data-rdk-focus`: a marker that lets an app exclude Redrick from a global `:focus-visible` outline without naming a class.

Every part that takes part in a focus ring now carries the attribute. `data-rdk-focus="container"` is the part that draws the
ring for everything inside it — the field group, the combobox group, the tags-input frame, the pin frame, the token-field
shell. `data-rdk-focus="control"` is a part that owns a ring and sits inside one of those: the field control, the combobox
input and toggle, the tags entry, the pin input.

An app that keeps a global outline can now write `:not([data-rdk-focus])` instead of `:not(.rdk-…)` — which the system
forbids, and which would break on the first rename. The winner is stated in the shipped stylesheet: inside a container the
control paints nothing, because two rings on one field read as an error and the container's ring is the one the label and the
helper text belong to. The rule ships in `styles/focus-ownership.css`, imported by `redrick-react/styles.css`.

`guides/integration.md` carries the selector and the reasoning; `test/focus-marker.test.tsx` asserts the markers on five
families and that the shipped stylesheet still states the winner.
