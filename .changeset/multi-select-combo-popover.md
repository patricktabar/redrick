---
'@patricktabar/redrick-react': patch
---

Select and ComboBox: give the multiple popovers the shared overlay surface and right-align the multiple
ComboBox tick.

The multiple popovers (`MultiSelectPopover` and `MultiComboBoxPopover`) now carry `rdk-popover` alongside their
own class, so they get the same border, radius, raised background and overlay shadow as the single variants
instead of painting transparent. The ComboBox item is a flex row, so the selected tick's `margin-inline-start:
auto` pushes it to the trailing edge instead of sitting next to the label.

Rich options are documented and shown in new Storybook examples: `Persona` inside `Select.Item` and
`ComboBox.Item`, with `textValue` carrying the plain name so `Select.Value` and the ComboBox input show the
name rather than the concatenated children. `Select.Value` now renders `selectedText` by default (falling back
to the item's rendered children when no text value exists), plain-text `Select.Item`s derive a `textValue`, and
the multiple ComboBox accepts `renderItem` for rich option content.
