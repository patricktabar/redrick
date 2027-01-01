---
'@patricktabar/redrick-react': minor
---

Multiple `ComboBox` follows the multiple `Select` model: `ComboBox.Tags` is a separate part (place it inside `ComboBox.Group`, outside it, or omit it for dropdown-only selection), and `ComboBox.Group` no longer renders tags itself. The multiple popover closes on Escape (focus returns to the input), outside pointer down, focus moving into a dialog/overlay, and opening another multi Select or ComboBox closes the previous one.
