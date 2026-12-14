---
'@patricktabar/redrick-data-table': minor
---

Move the table onto TanStack Table v9 natively: `useTable` with an explicit `tableFeatures({ … })` set —
sorting, grouping with the aggregation the group rows read, expanding, column visibility and column sizing —
instead of v8's `useReactTable` plus `get*RowModel` options. The row models are now the tree-shakable features
v9 ships, and the sort and aggregation registries name exactly what this table uses (`alphanumeric`, `text`,
`datetime`; `sum`, `extent`), so `sortFn: 'auto'` and `aggregationFn: 'auto'` keep working.

**Breaking: the `columns` type changed.** `DataTableProps.columns` is now `DataTableColumn<T>[]`, exported
from this package, instead of TanStack's `ColumnDef<T, never>`. A column list written against v9 passes
unchanged — only its annotation moves: `const columns: DataTableColumn<Row>[]`. Code that imported
`ColumnDef` from `@tanstack/react-table` for this prop has to import `DataTableColumn` from here instead, and
the row type is now constrained to TanStack's `RowData`. The props, the rendered DOM, `rowAction`,
`selectionBar` and `addRow` are untouched.

Measured, gzipped: package js 8348 → 9067 bytes, declarations 3.9k → 4544 (the feature set is spelled out in
the types), css unchanged. The honest comparison is a bundle of this package with its dependencies:
103,313 → 105,754 bytes. v9's store layer costs slightly more than the tree-shaken row models save, so this
port is not the size win the issue expected.
