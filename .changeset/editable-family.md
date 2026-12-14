---
'@patricktabar/redrick-react': minor
---

An Editable family: text that becomes a field where it stands.

`Editable` + `Editable.Preview` / `Input` / `Label` / `Controls` / `Submit` / `Cancel` / `Edit`, at
`@patricktabar/redrick-react/editable`.

Both states take `font: inherit`, so a title stays a title while it is being edited instead of collapsing
into a form control — the type is the caller's, passed on the parts.

- `activationMode` defaults to `click`, not `focus`: with `focus`, tabbing through a page opens an editor on
  every title it passes.
- `submitMode` defaults to `both`; in `multiline`, Enter breaks the line and ⌘/Ctrl+Enter commits.
- `onValidate` refuses a value and keeps the editor open with the reason, because closing on a bad value drops
  what the person typed.
- Keyboard focus is a wash plus the accent rule, not an outline: the light accent tints measure 1.2:1 against
  the surface, so the rule carries the 3:1 a focus indicator needs and the wash only says "this is text".

Seven unit tests, six stories, an MDX page.
