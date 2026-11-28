---
'@patricktabar/redrick-react': patch
---

Focus is visible again inside grouped fields. Search, combo box, number field, date field and token
field drew their ring from `[data-focus-within]`, which React Aria 1.22 does not emit on those
wrappers — keyboard focus inside them had no indicator. The selectors now match `:focus-within` as
well, so the ring appears whether or not the data attribute is there.

Sheet and toast close buttons and menu items also gained explicit `:focus-visible` rings, and the
date-range-picker carries the date-picker trigger rule it was missing because it never imports that
stylesheet.
