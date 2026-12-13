---
'@patricktabar/redrick-react': patch
---

`DateField`, `DatePicker`, `DateRangePicker` and `TimeField` draw **one** box and **one** focus ring.

The stylesheet gave `.rdk-date__group` and `.rdk-date__input` the same border, field background and focus
outline, and the input lives inside the group: a rounded box inside a rounded box, with two red rings on
focus. The group is the control now, and an input inside it is a bare row of segments. A field that is its
own control keeps the box and the ring.
