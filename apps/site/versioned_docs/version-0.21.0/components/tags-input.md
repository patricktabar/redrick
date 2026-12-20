---
title: TagsInput
---

# TagsInput

A field where the value is a list.

<Canvas name="Playground" family="tags-input" />
<!-- controls: Playground -->

## A field, not a collection

`TagGroup` is a collection you browse and select from. `TagsInput` is a control you type into: one border,
one focus ring, chips that wrap inside it. If the user picks from a known list, use `TagGroup`; if the user
invents the values, use this.

## The keyboard

| Key | What happens |
| --- | --- |
| `Enter`, `,` | commit the text as a tag |
| `Backspace` on an empty field | remove the last tag |
| `Tab` | leave the field, committing what was typed |
| blur | commit what was typed |

## Paste

`ada@x, grace@y, alan@z` pasted from a spreadsheet becomes three tags, not one tag with commas in it. That
is the case that decides the API: `separators` is a list, and it also splits on newlines.

## Rules

- **Duplicates are ignored** (case-insensitive) unless `allowDuplicates`. Two tags that read the same are
  one tag with a typo.
- **`max` stops at the limit** and the description says so; it does not silently drop the oldest tag.
- **Additions and removals are announced** in a polite live region — a screen reader hears "2 tags added"
  rather than a field whose content changed under it.

## Not yet

- **Suggestions.** No menu of known values; that is a combobox, and a different component.
- **Chips as draggable.** Reordering is not supported.
