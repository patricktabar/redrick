---
'@patricktabar/redrick-react': patch
---

Three defects the sizes grid surfaced:

- `RadioGroup` never forwarded its size to the options, so a group asked for `sm` or `lg` rendered
  `md` boxes. `Radio` now inherits from the group and may still override it.
- The search field had no `lg` rule and silently fell back to `md`; the whole control ladder is now
  28 / 32 / 40 like every other single-line field.
- `NumberField.Increment` and `NumberField.Decrement` were the same component with no `slot`, so
  rendering a number field threw "a slot prop is required".
