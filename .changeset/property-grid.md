---
'@patricktabar/redrick-react': minor
---

Adds the `PropertyGrid` family: typed key/value rows that read-to-edit in place, composed from `DescriptionList`, `Editable`, `SelectPanel`, `Badge`, `DatePicker` and `Calendar`. Parts: `Root`, `Row`; editors: text, select, multi-select, date and relation. The value and editor share one grid cell so the row does not shift; Enter/blur commit, Escape reverts, and focus returns to the value. Read-only, disabled and empty states are supported, with an `aria-label` per row. Also lets `Editable.Input` forward an `aria-label` passed by the caller instead of clearing it.
