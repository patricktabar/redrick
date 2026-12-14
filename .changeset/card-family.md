---
'@patricktabar/redrick-react': minor
---

A Card family, multiple selection, and a disabled button that can explain itself.

**New:** `Card` — media, header, body and footer, `vertical` and `horizontal`, five tones, four densities,
`isSelected` / `isDisabled`, and a whole-surface link that leaves the controls inside pressable. `Card.Media`
takes `background` to become the card's ground, with a `scrim` for copy over a bright picture. New export:
`@patricktabar/redrick-react/card`.

**New:** `Select selectionMode='multiple'` and `ComboBox selectionMode='multiple'`. React Aria's Select and
ComboBox are single by construction, so both are built as a listbox in a popover: the list stays open while
selecting, the chosen values become tags, `removeLabel` names their remove buttons, and the ComboBox filters on
what you type and clears the field on every pick. The ComboBox list comes from `items`, because a filter needs
labels as data rather than as rendered children.

Three failures found while building them, all fixed: RAC's popover took focus on open, so typing went to the
popover instead of the field (`isNonModal`); a remove button inside the Select trigger was a `<button>` inside a
`<button>`, so the tags now sit above the trigger; and the size rules pinned the ComboBox group's height, so the
multiple field grew outside its own border until the selector outranked them.

**New:** `Button isFocusableWhenDisabled` — a native `disabled` button cannot be reached by keyboard or screen
reader, so a hint explaining why it is disabled reaches nobody (WCAG 3.3.1). The prop renders `aria-disabled`
instead of the attribute and drops `onPress`. Measured before: `nativeDisabled: true`, `focusable: false`.

**New:** `TagGroup.Tag removeLabel` — the remove button announced "Remove" in every language.
