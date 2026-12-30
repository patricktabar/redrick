---
title: DescriptionList
---

# DescriptionList

Label and value, in three rhythms.

<Canvas name="Playground" family="description-list" />
<!-- controls: Playground -->

## dl, dt, dd

Not a table and not a stack of divs: a description list is what this is, and the semantics are what make
"Owner: Ada Lovelace" a **pair** rather than two unrelated strings. A screen reader announces the term and the
details together.

| Layout | Use for |
| --- | --- |
| `inline` (default) | a detail panel: label left, value right |
| `stacked` | a card or a summary block: label above |
| `columns` | a metadata block: pairs flowing into 2–3 columns |

## Rules

- **An absent value renders an em dash**, not empty space. `details` omitted keeps the row and states the
  absence — a missing row reads as an oversight.
- **`hint` is for context, not for a second value**: a timestamp, a unit, a source.
- **Not for tabular data.** If the columns need sorting, filtering or alignment by number, it is a table.
