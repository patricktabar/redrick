---
title: DataTable
---

# DataTable

## Purpose

A read-only grid for records: deployments, invoices, members. Each row is an entry, each column a
property. It is not a spreadsheet and not a form — no inline editing in this version.

The model is TanStack Table, the semantics are React Aria, the surface is Redrick. Read
`guides/data-tables` before composing one: it carries the rules that keep a grid from becoming a
spreadsheet.

## Anatomy

| Part | Owner | Responsibility |
| --- | --- | --- |
| `DataTable` | this package | wires the TanStack model into a RAC collection |
| `columns` | TanStack | accessor, header, cell renderer, size, `meta.tone` / `meta.format` |
| cell renderers | this package | `titleCell`, `statusCell`, `personCell`, `numberCell`, `dateCell`, `codeCell` |
| `selectionMode` | RAC | renders a checkbox column; selection state is RAC's |

## Usage

```tsx

<DataTable
  label='Deployments'
  data={rows}
  columns={columns}
  rowHeaderColumn='name'
  selectionMode='multiple'
  getRowId={(row) => row.id}
/>;
```

<Canvas name="Playground" family="data-table" />

## Empty state

<Canvas name="Empty" family="data-table" />

## Accessibility

- The grid exposes `rowheader` cells for the identity column and `gridcell` for the rest.
- `aria-sort` comes from React Aria and follows the TanStack sort state, including "none".
- Arrow keys move between cells, Page keys move by viewport, Escape exits cell focus mode.
- Selection is a checkbox in its own column with a tri-state header.

## Not yet

- **Column resize and width persistence.** Widths are computed, not draggable.
- **Row detail and expansion.** No detail panel per row.
- **Grouping and tree rows.** Flat data only.
- **Footer aggregates.** No summary row.
- **Virtualisation.** Every row renders.
- **Inline editing and drag reorder.** Out of scope for phase one.
