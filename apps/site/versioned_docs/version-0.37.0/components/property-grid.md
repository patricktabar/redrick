---
title: PropertyGrid
---

# PropertyGrid

Typed key/value rows that edit in place: click a value, get the editor for its type in the same box,
commit with Enter or blur, revert with Escape. No modal, no global edit mode.

<Canvas name="Playground" family="property-grid" />

## Composition

`PropertyGrid` is the `DescriptionList` inline rhythm with an editable value cell. The label stays a
`dt`, the value a `dd`, and each row is a `group` named by its label.

| Part | Job |
| --- | --- |
| `PropertyGrid.Root` | the description list; `size`, `readOnly` and `isDisabled` inherit to every row |
| `PropertyGrid.Row` | one label/value row; the editor is chosen by `editor` |

`editor` is `text` (default), `select`, `multi-select`, `date` or `relation`. Text composes `Editable`,
select and relation compose `SelectPanel`, multi-select composes `SelectPanel` with multiple selection
and `Badge` pills, and date composes `DatePicker`. Options can carry a `tone`, which paints the selected
value as a coloured pill.

## Behaviour

- **Click a value** and the editor swaps into the same box; the display stays mounted and hidden so the
  row cannot jump. Value and editor share one CSS grid cell and one control height.
- **Enter or blur commits**, **Escape reverts**. Focus returns to the value after either.
- **Single select commits the choice** when an option is picked; multi-select stays open while toggling
  and commits on Enter, blur or leaving the panel.
- **Read-only** rows render plain text and expose no editor. `readOnly` and `isDisabled` can be set on
  the grid or per row.
- **Empty values** keep their place and state the absence (`—` by default, or `emptyLabel`).

## Accessibility

- Each row is a `group` with `aria-label` (defaults to the string label; pass `ariaLabel` for a
  non-string label).
- The value button names both the property and its current value, e.g. `Status: Open`.
- The text editor input carries the same accessible name; pickers label their trigger from the row.
- No dialog is opened: the editor lives inside the row, and popovers are non-modal.

## Not yet

- No bulk edit mode or modal editor by design: each row is its own read-to-edit transition.
- No custom editor render prop; the five typed editors are the contract.
