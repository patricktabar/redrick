---
'@patricktabar/redrick-data-table': minor
---

DataTable rows can open a record, and a selection produces its own surface.

`rowAction` makes the row-header cell the row's one link — or a button, when the consumer has an action and
no href — and the rest of the band a pointer target. A press that lands on a control inside a cell belongs to
that control; a press anywhere else opens the row once. Precedence with `selectionMode` is declared instead
of fought: `rowAction` turns row-press selection off, so a row cannot both open and tick, and the checkbox
column stays the only affordance that selects. Tab follows the order the DOM can already prove — the link,
then that row's controls, then the next row's link — because React Aria treats a grid as one tab stop and
would otherwise have carried focus straight out of the table, leaving the link unreachable by keyboard.

`selectionBar` is the surface a selection produces: a floating toolbar carrying the caller's count, sum,
actions and an optional error, with a clear control, and Escape clearing the selection. It appears with the
selection and leaves with it, and it never takes focus — the polite count is what announces. `label` names
each checkbox, replacing React Aria's default of naming it after the row header.

Both are additive: a table that passes neither prop renders exactly the table it rendered before.

Measured (gzip, bytes): js 4445 → 6723, css 2939 → 3568. Two features with a keyboard path and a
focus-managed surface do not fit in the old numbers, so the package's budget moves 5120 → 7168 js and
3072 → 3840 css, with the measurement recorded next to it in `tools/size-budget.json`.
