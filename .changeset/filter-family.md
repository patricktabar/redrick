---
'@patricktabar/redrick-react': minor
---

Adds the `Filter` family: a type-driven, Notion-style filter builder that emits structured `{ combinator, rules }` data without evaluating it. Parts: `Root`, `Group`, `Rule`, `Field`, `Operator`, `Value`, `Combinator`, `AddRule`, `RemoveRule`, `Bar`, `Pills`, `Pill` and `Builder`. `FILTER_OPERATORS` maps field type to operators and `FILTER_VALUE_EDITORS` maps it to the existing Redrick control (`TextField`, `NumberField`, `DatePicker`/`DateRangePicker`, `Select`, `SelectPanel`, `Checkbox`). Changing a field resets its operator and value; `between` renders range editors; AND/OR appears only when a group holds more than one rule. The bar renders removable active pills whose popover edits field/operator/value live, and `+ Filter` opens a single-rule builder that commits on the first change.
