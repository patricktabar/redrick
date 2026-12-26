---
title: Table
---

# Table

## Table

## Purpose

A grid of records with sortable, resizable columns and row selection. For two or three attributes per item, a GridList or a ListBox reads better; a Table is for scanning many attributes across many rows.

## Anatomy

| Part                        | RAC export                | Responsibility                                       |
| --------------------------- | ------------------------- | ---------------------------------------------------- |
| `Table.Root`                | `Table`                   | collection, selection mode, sorting                  |
| `Table.ResizableContainer`  | `ResizableTableContainer` | enables column resizing with a scroll container      |
| `Table.Header / .Column`    | `TableHeader / Column`    | header row; the first column should be `isRowHeader` |
| `Table.Resizer`             | `ColumnResizer`           | drag handle inside a column                          |
| `Table.Body / .Row / .Cell` | `TableBody / Row / Cell`  | records and cells                                    |
| `Table.Footer`              | `TableFooter`             | totals or a summary row                              |

## Usage

```tsx

<Table.Root aria-label='Projects'>
  <Table.Header>
    <Table.Column isRowHeader>Name</Table.Column>
    <Table.Column>Status</Table.Column>
  </Table.Header>
  <Table.Body>
    <Table.Row id='1'>
      <Table.Cell>Apollo</Table.Cell>
      <Table.Cell>Active</Table.Cell>
    </Table.Row>
  </Table.Body>
</Table.Root>;
```

<Canvas name="Playground" family="table" />

## Selection

`selectionMode="multiple"` adds checkboxes and a select-all in the header.

<Canvas name="Selectable" family="table" />

## Empty state

<Canvas name="Empty" family="table" />

## Tokens

| Variable                   | Default                  |
| -------------------------- | ------------------------ |
| `--rdk-table-row-height`   | 40px × --rdk-scale-space |
| `--rdk-table-cell-padding` | --rdk-space-250          |

## Accessibility

- Role is `grid`; rows are focusable and arrow keys move between cells.
- Mark the identifying column with `isRowHeader` so rows are announced by name, not by index.
- Sort state must live on the column (`allowsSorting` + `sortDescriptor`), not on a caret icon only.

## Composition recipes

**Data table**

````tsx
<Table.Root aria-label="Invoices">
  <Table.Header><Table.Column isRowHeader>ID</Table.Column></Table.Header>
  <Table.Body>{rows.map((r) => (
    <Table.Row key={r.id} id={r.id}><Table.Cell>{r.id}</Table.Cell></Table.Row>
  ))}</Table.Body>
</Table.Root>```

**Resizable columns**

```tsx
<Table.ResizableContainer>
  <Table.Root aria-label="Invoices">
    <Table.Header><Table.Column isRowHeader>ID<Table.Resizer /></Table.Column></Table.Header>
  </Table.Root>
</Table.ResizableContainer>```

**Bulk selection**

```tsx
<Table.Root aria-label="Invoices" selectionMode="multiple" onSelectionChange={setKeys}>…</Table.Root>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use a row header | Mark every column as a plain cell |
| Let the table own sorting state | Sort on the server without telling the table |
| Paginate beyond ~50 rows | Render thousands of rows and hope |

## Not yet

- **Column sizing.** Fixed by content and the width you give the table.
- **Grouping, expansion, aggregates.** The `data-table` family carries the richer model; the
  semantic table stays a table.

## Related

Components/ListBox · Components/GridList · guides/data
````
