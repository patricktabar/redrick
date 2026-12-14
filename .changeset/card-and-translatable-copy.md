---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-data-table': minor
---

A Card family, and the copy a product can translate.

**New:** `Card` — media, header, body and footer, `vertical` and `horizontal`, five tones, four densities,
`isSelected` / `isDisabled`, and a whole-surface link that leaves the controls inside pressable. `Card.Media`
takes `background` to become the card's ground, with a `scrim` for copy over a bright picture. New export:
`@patricktabar/redrick-react/card`.

`Card.Media`'s `background` was designed against a measured failure: with two grid rows the footer landed in an
implicit third, so the image stopped short of the card's bottom edge.

**New:** `Button isFocusableWhenDisabled` — a disabled control that stays in the tab order, renders
`aria-disabled` instead of the native attribute, keeps its hint or tooltip reachable, and never fires `onPress`.
Without it a disabled button is unreachable, so the reason it is disabled never reaches anyone (WCAG 3.3.1).

**Fixed:** every string a screen reader reads is now the caller's — `TagGroup.Tag removeLabel`, `DataTable
selectionBar.selectionLabel` / `clearSelectionLabel`, and `DataTable emptyLabel` for the default empty slot.
The English defaults stay, but nothing forces them into a page written in another language.

The data-table stylesheet had an unopened comment at line 385: the parser skipped to the next `{` and dropped
the whole `.rdk-data-table__add-row` rule. Measured in the built story, the band had `border-block-start:
none` and a square bottom corner. It has the dashed rule and the frame's corners again.
