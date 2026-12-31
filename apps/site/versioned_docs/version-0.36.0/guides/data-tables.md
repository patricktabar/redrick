---
title: Data tables
---

# Data tables

A table where the model is TanStack and the semantics are React Aria. Read this before building a
screen with `DataTable`: it is a composition, not a component, and the rules below are what stop a
grid from becoming a spreadsheet.

## Why two libraries

| Layer | Owner | Answers |
| --- | --- | --- |
| model | TanStack Table | which columns are visible, what order, which sort, which rows |
| semantics | React Aria `Table` | grid roles, `aria-sort`, arrow-key navigation, selection interaction |
| surface | Redrick | hairlines, header ink, row height, pills, avatars, sticky edges |

Neither library may own both model and interaction: two sources of truth is how a sort indicator ends
up disagreeing with the data, or a resize fights the column model.

## The five rules

1. **One hairline per row, no vertical rules.** A grid of boxes competes with the data. A row divider
   is enough to track across; the eye follows the row, not the cell.
2. **The header is a label, not a heading.** Muted ink, `label-sm` size, medium weight, no uppercase.
   A header that shouts competes with the content it describes.
3. **Numbers right, text left, identifiers mono — header included.** A header left-aligned over a
   right-aligned column points at the wrong edge; `meta.align: 'end'` moves both. Tabular figures in every numeric column, so digits
   line up; a branch name or an ID in mono so its shape is distinguishable at a glance.
4. **Tone belongs to the value, not the column.** A status column maps its own tones
   (`meta.tone` may be a function of the value). A column painted one colour lies about half its rows.
5. **Chrome appears on interaction.** No borders on cells, no zebra stripes, no background until hover
   or selection. Density comes from row height, not from adding visual structure.

## Column types

| Type | Renderer | Notes |
| --- | --- | --- |
| title | `titleCell` | the row's identity; single line, ellipsised |
| status / select | `statusCell` | tinted pill, `on-subtle` ink, quiet border |
| number | `numberCell` | `meta.align: 'end'` (header follows), tabular, optional `meta.format` |
| date | `dateCell` | `<time dateTime>`; `meta.dateStyle` may be `relative` |
| person | `personCell` | initials avatar plus name; `meta` for a role |
| code | `codeCell` | mono, never wrapped |

## Usage

```tsx

const columns = [
  { accessorKey: 'name', header: 'Deployment', cell: titleCell },
  { accessorKey: 'status', header: 'Status', cell: statusCell, meta: { tone: (v) => toneFor(v) } },
  { accessorKey: 'owner', header: 'Owner', cell: personCell },
  { accessorKey: 'commits', header: 'Commits', cell: numberCell },
];

<DataTable
  label='Deployments'
  data={rows}
  columns={columns}
  rowHeaderColumn='name'
  selectionMode='multiple'
  getRowId={(row) => row.id}
/>;
```

## Rules an agent must not break

- **`label` is required.** A table without an accessible name is unusable with a screen reader.
- **`getRowId` is required when the list can reorder.** Index ids silently move selection to the wrong
  row after a sort.
- **`rowHeaderColumn` marks the identity column**, so a screen reader announces each row by its title
  instead of by its first cell.
- **Never encode state in colour alone.** Status pills carry text; selection carries a checkbox.
- **Never put an interactive control inside a row cell** other than the selection checkbox. It breaks
  grid keyboard navigation.

## What phase one does not do

Inline editing, row drag, column drag, grouping and footer aggregates are deliberately absent. Each
one is a state machine, not a style: shipping them as decoration produces a grid that looks editable
and is not.

## Scrolling and the pinned column

A table with more columns than width does not shrink its content until it is unreadable: the body
scrolls sideways and the **first column stays pinned**, so the row's identity never leaves the screen.
The pinned column carries the hairline shadow that tells you content is passing underneath it. The
header is sticky vertically for the same reason: after the twentieth row, "what does this column
mean" must still be answerable without scrolling up.

## Selection and bulk actions

Selection is a checkbox column with a tri-state header. The table owns the mechanism; the **bulk
action bar is the app's composition** — count, actions, and a way to clear — placed above the table
and tinted with the accent `subtle` fill so it does not read as part of the grid. Never put per-row
actions in cells: they break grid keyboard navigation.

Selected rows take a quiet tint, not an accent wash: at ten selected rows an accent wash turns the
table into a colour block and the data stops being readable.

## Density

Rows are `calc(36px * --rdk-scale-space)`, so switching a screen to compact compacts the table with
everything else. Type does not shrink with it — a denser table that also shrinks its type trades
readability for row count, and the user cannot undo that.

## Long values

One line, ellipsised, full value in the DOM. Wrapping is a deliberate opt-in per column, not a global
setting: a table where one column wraps and the rest do not has rows of uneven height, which destroys
the scan.

## Column visibility

Visibility is model state: `hiddenColumns={['commits', 'deployed']}` removes them from the header, the
body model and the accessibility tree at once. Hiding with CSS only leaves a screen reader announcing
columns nobody can see.

## The stories, and what each one is for

| Story | Answers |
| --- | --- |
| `Playground` | the default shape: sticky header, pinned first column, sortable, selectable |
| `SelectionWithBulkActions` | selection plus the bulk bar composition, with a tri-state header |
| `Sorted` | what `aria-sort` looks like when the model already has a sort |
| `Compact` | density applied to the table through the shared scale |
| `WideWithPinnedColumn` | horizontal scroll with the identity column pinned |
| `LongValues` | truncation under a narrow container |
| `ManyRows` | the sticky header doing its job after sixty rows |
| `HiddenColumns` | visibility as model state |
| `Empty` | the empty state replacing the body |

## Resizing columns

```tsx
<DataTable resizable … />
```

React Aria's resizable table container owns the width *while the drag runs* — two models writing the same
width is how a column snaps back on the next render. TanStack keeps the model: which columns exist, their
order, their cells. The handle is a 4px strip on the trailing edge of every header, with `cursor: col-resize`
and `touch-action: none`; `minWidth` comes from the column definition's `minSize` (default 80).

## Expandable rows

```tsx
<DataTable subRow={(row) => <DeploymentDetail row={row} />} … />
```

`subRow` adds an expander column and renders the detail as **a row of its own**, spanning every column, under
the row it belongs to. That is the honest structure: the detail is part of the same grid, it scrolls with it,
and it inherits the same column widths.

The expander is a button with `aria-expanded`, labelled "Expand row" / "Collapse row", and its chevron turns
90°; the panel is `bg-surface` and reads as secondary, because it explains the row rather than adding to it.

## Grouping and totals

```tsx
<DataTable groupBy={['status']} … />
```

A group is a **row of its own**: it opens, it shows how many rows it holds, and the columns that declare an
`aggregationFn` answer with a total instead of a value.

- `defaultGroupsExpanded` opens everything on first render. It is off by default — a grouped table that
  arrives expanded is just a list with extra rows.
- Totals use the column's own `meta.format` where there is one: a duration that reads `12s` per row reads
  `36s` as a total, not `36000`. A column that needs something else says so with `aggregatedCell`.
- TanStack's `auto` aggregation covers numbers (sum) and leaves everything else blank; a column that should
  stay empty in a group row simply has no `aggregationFn`.

The group label is the grouped column's own cell renderer plus a count badge, so a status group keeps its
tone pill — the summary looks like the thing it summarises.

## Virtualization

```tsx
<DataTable virtualized maxHeight='22rem' … />
```

Five thousand rows, nineteen in the DOM: React Aria's table layout positions sticky rows in a virtual scroll
container and recycles them as you scroll. Measured on the story: `aria-rowcount="5001"`, 19 rendered rows,
`scrollHeight` 200 040px (5000 × 40).

Two things it needs from the surface, both handled here and worth knowing if you build your own:

- **A height to scroll in.** `maxHeight` defaults to 24rem; without a bounded container there is nothing to
  virtualize against.
- **Row and header heights that match the layout.** The virtualizer positions rows from `rowHeight` (40px in
  the default density), not from your CSS. A header with no explicit height collapses to a hairline and its
  labels hang over the first row — which is exactly what it did before the height was stated.

Virtualization is for length, not for speed: sorting, grouping and selection still run on the whole model.
If the data is far larger than a few thousand rows, page it and keep the table honest about the total.

## Surface details

- **One row height for header and body: 40px.** The 1px row rule is inside the box (`box-sizing: border-box`),
  otherwise the body measured 41 under a 40px header and every row drifted a pixel.
- **Slim scrollbars on both axes.** A transparent track, a pill thumb with a transparent border, and
  `scrollbar-width: thin`. CSS cannot force overlay scrolling — that is a platform preference — but this reads
  as an overlay where the platform allows one, and stops occupying a gutter where it does not. The styles apply
  to the element that actually scrolls, which is the resizable container when the table is resizable.
- **8px of inline padding on every cell, header included.** The expander column is the only one with its own
  width (40px), and it centres its chevron rather than padding it.
