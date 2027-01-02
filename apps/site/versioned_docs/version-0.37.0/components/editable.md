---
title: Editable
---

# Editable

Text that becomes a field where it stands, and goes back to text when you are done.

<Canvas name="DocumentTitle" family="editable" />
<!-- controls: DocumentTitle -->

## The type is yours

The preview and the editor both take `font: inherit`. Neither sets a family, a size, a weight or a
line-height, which is the whole point: a title stays a title while it is being edited instead of collapsing
into a form control. Pass the type on the parts — `style`, a class, whatever your page already uses.

```tsx
<Editable defaultValue='Q4 review' aria-label='Document title'>
  <Editable.Preview style={titleStyle} />
  <Editable.Input style={titleStyle} />
</Editable>
```

## Two states, three moments

- `onValueChange` fires on every keystroke, while the editor is open.
- `onCommit` fires when the value is accepted — Enter, blur, or the submit control.
- `onCancel` fires when the edit is abandoned — Escape, or the cancel control.

They are separate because they are different events. Flattening them into one `onChange` is how a form ends
up saving a value the person had already abandoned.

## Activation

`click` is the default, not `focus`. With `focus`, tabbing through a page opens an editor on every title it
passes — the keyboard user gets ten editors instead of ten buttons. `focus` is still available, and `none`
leaves the entry point to an explicit `Editable.Edit`.

The preview is a real `<button>`, so Enter and Space work without inventing a key handler on a `div`.

## Submitting

| `submitMode` | What commits |
| --- | --- |
| `enter` | Enter |
| `blur` | leaving the field |
| `both` | either |
| `none` | only a control |

In `multiline`, Enter is a line break and ⌘/Ctrl + Enter commits — the chord every editor uses, because
plain Enter has a job.

`onValidate` returns a message to refuse the value. A refused commit keeps the editor open with the message
attached: closing would drop what the person typed, which is worse than a field that insists.

## Controls

`Editable.Controls` holds two square icon buttons of the same box: `Editable.Submit` (a check) and
`Editable.Cancel` (a cross). The words are the accessible name: a string child (`<Editable.Submit>Save</Editable.Submit>`)
or an `aria-label` names the button, and the defaults are `Save` and `Cancel`. `size` (`sm | md | lg`) scales
the square from the control ladder — 24, 28, 32px.

## Rules

- **The preview is the label.** Give the root an `aria-label` when the visible text is the title itself;
  use `Editable.Label` when the field needs a name of its own.
- **Focus returns to the preview** after commit and after cancel. An editor that closes onto the body loses
  the keyboard user's place.
- **No borders around the text.** The affordance is a wash and an underline, so the text does not move when
  the editor opens.
