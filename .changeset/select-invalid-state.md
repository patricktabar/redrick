---
'@patricktabar/redrick-react': minor
---

Select: the invalid state reaches the trigger, and `Select.Error` carries the message.

- `isInvalid` on `Select.Root` now puts `aria-invalid="true"` and `data-invalid="true"` on the trigger, the way `TextField.Control` gets them. React Aria puts `data-invalid` on the root only and its `Button` drops `aria-invalid` in `filterDOMProps`; the trigger reads the state from `SelectContext` and writes both attributes on the node.
- `select.css` paints `.rdk-select__trigger[data-invalid]` with `--rdk-tone-danger-border` — the same rule `text-field.css` applies to `.rdk-field__control` — placed after the focus rule so an invalid trigger keeps the danger border while focused.
- New `Select.Error` part: React Aria's `FieldError` in the single root (renders only while invalid; the Select adds its id to the trigger's `aria-describedby`), and the same role by hand in the `selectionMode='multiple'` root, which now accepts `isInvalid` too. The message is `body-sm` at the body-sm line height in `--rdk-color-fg-danger`, no margin — the shared field role.
- Docs: `Select.Error` in the anatomy table, an "Invalid" section, and an `Invalid` story.
