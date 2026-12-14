# @patricktabar/redrick-data-table

A sortable, selectable data table on TanStack Table, with Redrick's styling and React Aria's keyboard
model. Kept separate from `redrick-react` because TanStack is a large dependency most pages never need.

```bash
pnpm add @patricktabar/redrick-data-table
```

```tsx
import {
  DataTable,
  numberCell,
  statusCell,
  titleCell,
  type DataTableColumn,
} from '@patricktabar/redrick-data-table';
import '@patricktabar/redrick-data-table/styles.css';

const columns: DataTableColumn<Service>[] = [
  { accessorKey: 'name', header: 'Service', cell: titleCell },
  { accessorKey: 'commits', header: 'Commits', cell: numberCell, meta: { align: 'end' } },
  { accessorKey: 'state', header: 'State', cell: statusCell },
];

<DataTable data={rows} columns={columns} label='Services' />;
```

`DataTableColumn<T>` is our own alias for TanStack's `ColumnDef` bound to the table's feature set, so a
consumer's columns never name the engine's generics. Column and data identities must be stable between
renders: the table keeps its state in atoms and compares the slices it is handed, so a fresh object literal
on every render is a re-render loop, not an optimisation.

## Pairs with

`@patricktabar/redrick-react` for the surrounding page, `@patricktabar/redrick-tokens` for the stylesheet, `@patricktabar/redrick-formats` for date and currency cells.

---

Part of Redrick. MIT.
