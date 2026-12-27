---
'@patricktabar/redrick-react': minor
---

SearchField gains a visible `Label` part.

`SearchField.Label` renders a label above the field in the same shape as `Select.Label` and
`TextField.Label`, and RAC associates it with the searchbox (`htmlFor`/`id` plus `aria-labelledby`).
`SearchField.Root` and `SearchField.Control` expose the compound form while the flat
`<SearchField label='…' />` stays for dense toolbars; when a visible label is rendered it is the
accessible name and the `label` prop does not shadow it. With neither, the input keeps the default
name `Search`. The field stack takes `--rdk-space-field-gap` and the label carries the full label-md
role, matching the other field families.
