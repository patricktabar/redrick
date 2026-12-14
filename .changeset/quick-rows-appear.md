---
'@patricktabar/redrick-data-table': minor
---

`addRow` creates a row in place: a full-width button under the rows at rest, swapped for the caller's editor in the same band.

The slot renders after the table, inside its frame — after the `Virtualizer` as well. `virtualized` fixes React Aria's `TableLayout` at `rowHeight: 40`, so an editor taller than a row cannot live inside the virtualizer's coordinate space; below it the slot is outside the fixed height and looks the same with and without virtualization.

While editing, the editor renders inside a `<form>`: the caller's confirm is `type="submit"` (Enter submits; every other button in the row is `type="button"`), Esc cancels, focus moves to the first field on open and returns to the trigger on close. A confirm that returns `false` or rejects keeps the editor open, shows `error` in the slot and keeps the focus there; while it is in flight the slot carries `aria-busy` and `pending` reaches the editor so the confirm can disable itself. No `className`, no product copy — every string is the caller's.

`tools/size-budget.json`: redrick-data-table js 5.0k → 6.0k, css 3.0k → 3.5k, assets 3.0k → 3.5k. The package measures 4.3k → 5.9k, 2.9k → 3.2k and 2.4k → 3.4k (gzip); most of the JS step is the slot's focus, submit and validation state, and the assets step is the new declaration file.
