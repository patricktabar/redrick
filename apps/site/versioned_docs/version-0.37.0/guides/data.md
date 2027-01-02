---
title: Data display
---

# Data display

Reading data is a different job from choosing it. Redrick splits the two: a collection you _scan_ versus a collection you _pick from_.

| Job                     | Component             | Signal to use it                       |
| ----------------------- | --------------------- | -------------------------------------- |
| Many attributes per row | `Table`               | 3+ columns, sorting, bulk actions      |
| Cards with 2–4 facts    | `GridList`            | visual items, keyboard browse          |
| Flat list of text       | `ListBox`             | selection, sections, no columns        |
| Choose one from many    | `Select` / `ComboBox` | in a form, list is hidden until opened |
| One value in a range    | `Meter`               | storage, score                         |

## Rules

- Mark the identifying column with `isRowHeader`; without it rows are announced by position.
- Never paginate by hiding rows in CSS — the table's own collection must hold the page.
- Sorting state lives on the table (`sortDescriptor`), not on a caret icon's class.
- A metric with no comparison is decoration: show the delta or the target.
- Numeric columns are tabular: `font-variant-numeric: tabular-nums`, right-aligned.
- Empty, loading and error are three states of the same table; design all three before shipping one.
