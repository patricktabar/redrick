# @patricktabar/redrick-data-table

A sortable, selectable data table on TanStack Table, with Redrick's styling and React Aria's keyboard
model. Kept separate from `redrick-react` because TanStack is a large dependency most pages never need.

```bash
pnpm add @patricktabar/redrick-data-table
```

```tsx
import { DataTable, numberCell, statusCell, titleCell } from '@patricktabar/redrick-data-table';
import '@patricktabar/redrick-data-table/styles.css';

const columns = [
  { accessorKey: 'name', header: 'Service', cell: titleCell },
  { accessorKey: 'commits', header: 'Commits', cell: numberCell, meta: { align: 'end' } },
  { accessorKey: 'state', header: 'State', cell: statusCell },
];

<DataTable data={rows} columns={columns} aria-label='Services' />;
```

State and `items` must be identity-stable between renders: TanStack memoises its row model against both,
and a fresh object literal on every render is an infinite re-render, not an optimisation.

## Pairs with

`@patricktabar/redrick-react` for the surrounding page, `@patricktabar/redrick-tokens` for the stylesheet, `@patricktabar/redrick-formats` for date and currency cells.

---

Part of Redrick. MIT.
