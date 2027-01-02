---
title: SelectPanel
---

# SelectPanel

A button that opens a searchable selection panel: sections, an optional Selected group, rich rows and
single or multiple selection.

<Canvas name="Playground" family="select-panel" />

## Parts

| Part | Job |
| --- | --- |
| `SelectPanel.Root` | items, selection mode, selected keys, query, open state |
| `SelectPanel.Label` | names the trigger |
| `SelectPanel.Trigger` | the button that opens the panel; shows the chosen value or count |
| `SelectPanel.Popover` | the anchored panel |
| `SelectPanel.Search` | filter input inside the panel; matches label, description and keywords |
| `SelectPanel.List` | grouped listbox; `showSelected` pins a Selected section |
| `SelectPanel.Footer` | optional footer slot |

## Multiple

`selectionMode='multiple'` renders a checkbox per row and keeps the panel open while toggling; `showSelected`
pins the chosen rows in a `Selected` section above the groups.

<Canvas name="Multiple" family="select-panel" />

## Dismissal

Escape closes the panel and returns focus to the trigger; a pointer down outside closes it; focus moving
into a dialog or another overlay closes it; opening another SelectPanel, multiple Select or ComboBox closes
the one that was open.

## Accessibility

- The trigger has `aria-haspopup="dialog"`, `aria-expanded` and `aria-labelledby` pointing at the label.
- The search input is a `searchbox` that controls the listbox; the listbox carries `aria-multiselectable` in
  multiple mode.
- Checkboxes and leading dots are `aria-hidden`; the row label is the accessible name.
