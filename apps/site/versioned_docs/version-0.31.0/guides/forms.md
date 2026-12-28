---
title: Forms
---

# Forms

Forms are the part of the system where the wiring matters more than the looks: one id per control, one described-by chain, one place that decides what "invalid" means.

## Composition

```tsx
<Form.Root onSubmit={save}>
  <TextField.Root
    name='email'
    type='email'
    isRequired
  >
    <TextField.Label>Email</TextField.Label>
    <TextField.Control />
    <TextField.Description>Used for receipts only.</TextField.Description>
    <TextField.Error>Enter a valid address.</TextField.Error>
  </TextField.Root>
  <Form.Actions>
    <Button type='submit'>Save</Button>
  </Form.Actions>
</Form.Root>
```

## Validation

| Behaviour      | Prop                                    | What the user sees                                |
| -------------- | --------------------------------------- | ------------------------------------------------- |
| Browser native | `validationBehavior="native"` (default) | the browser bubble, submit blocked                |
| Inline, styled | `validationBehavior="aria"`             | our error slot, focus moved to the first offender |
| Server failure | `<Form.Error>`                          | one `role="alert"` at the top of the form         |

Pick one per form and keep it. Mixing them means two different error presentations in one screen.

## Sizes

Every single-line control takes `size`: `sm` 28px, `md` 32px (default), `lg` 40px — the same heights
the buttons use, so a field and a button share a row without hand-tuning.

| family       | sm  | md  | lg  |
| ------------ | --- | --- | --- |
| TextField    | 28  | 32  | 40  |
| TextArea     | min-height scales, height is content | | |
| SearchField  | 28  | 32  | 40  |
| NumberField  | 28  | 32  | 40  |
| ComboBox     | 28  | 32  | 40  |
| Select       | 28  | 32  | 40  |
| DateField    | 28  | 32  | 40  |
| TokenField   | 28  | 32  | 40  |
| Checkbox     | 14  | 16  | 20  |
| Radio        | 14  | 16  | 20  |
| Switch       | 28×16 | 36×20 | 44×24 |

```tsx
<TextField.Root size='sm'>
  <TextField.Label>Seats</TextField.Label>
  <TextField.Control />
</TextField.Root>
```

Inline padding stays at `--rdk-space-control-x` (12px) at every size: the box grows, the rhythm does
not. Pick one size per form; mixing sizes in a row is what makes a form look hand-assembled.

## Rules

- One `Form.Root` per submit surface. Nested forms are invalid HTML.
- A description persists; an error replaces it. Do not stack both.
- Submit buttons are real `type="submit"` buttons so Enter in a text field submits.
- Disable the button _and_ guard the handler while a request is in flight; the disabled state alone is not a lock.
- Group related fields with `fieldset`/`legend` when the group needs a name — RAC's `CheckboxGroup`/`RadioGroup` already do this.

## Sizes, measured

Every control shares one ladder. The numbers below are measured from `Foundations/Form controls →
All sizes`, not asserted:

| control | sm | md | lg |
| --- | --- | --- | --- |
| text, number, date, search, select, combobox | 28px | 32px | 40px |
| checkbox, radio | 14px | 16px | 20px |
| switch | 16×28 | 20×36 | 24×44 |

A group passes its size to its options: `RadioGroup size='lg'` sizes every `Radio` inside, and an
individual option may still override it. If a control is missing a step, it does not fall back
silently any more — that is what the grid is for.

## Counting characters

```tsx
<TextField.Root maxLength={280}>
  <TextField.Label>Bio</TextField.Label>
  <TextField.Group>
    <TextField.Control />
  </TextField.Group>
  <TextField.Count />
</TextField.Root>
```

`TextArea.Count` is the same part on the multiline anatomy.

The counter reads the field's own state (`length` and `maxLength`) and renders `12 / 280`, or just the
number when there is no limit. It sits **beside the description, below the field**, aligned to the
end: a counter inside the input moves the text you are typing, which is worse than no counter.

At 90% of the limit it turns warning-toned — the last stretch is where people overwrite what they
meant to keep. It is `aria-live="polite"`, so the number is announced without interrupting.

## Read-only versus disabled

Two different states, two different jobs, and only one of them leaves the value in the form:

- **Read-only** (`isReadOnly`) keeps the value visible, keeps it in the submitted form, and removes
  it from the tab order for edits. Use it for a field the current role may see but not change.
- **Disabled** (`isDisabled`) removes the value from the form and from the accessibility tree. Use it
  only when the field is not part of this task at all.

Styling follows: read-only keeps `fg-default` ink on a quiet surface, disabled drops to
`fg-disabled`. A disabled field that the form still needs is the most common form bug there is.

## What forms do not do yet

- **Character count.** No `TextField.Count`; `maxLength` exists but nothing reads it back.
- **Password reveal.** No password field.
- **Pending fields.** Validation that runs against a server has no busy state.
- **Date presets.** A range picker ships without a "Last 7 days" rail.
- **Number formatting.** Steppers and addons exist; `formatter` / `parser` do not, so currencies are
  formatted by the caller.

These are catalogued with the systems that document them in `Guides/Parity with other systems`.
