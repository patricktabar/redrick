---
title: Form
---

# Form

## Form

## Purpose

Validation and submission context. `Form.Root` is React Aria's `Form`: it owns validation behaviour, wires field errors and blocks submit while invalid when behaviour is native.

## Anatomy

| Part           | RAC export | Responsibility                                                             |
| -------------- | ---------- | -------------------------------------------------------------------------- |
| `Form.Root`    | `Form`     | validation behaviour, submit, reset                                        |
| `Form.Actions` | `—`        | footer row for submit/reset                                                |
| `Form.Error`   | `—`        | form-level `role="alert"` for failures that belong to the whole submission |

## Usage

```tsx

<Form.Root onSubmit={save}>
  <TextField.Root
    name='email'
    type='email'
    isRequired
  >
    <TextField.Label>Email</TextField.Label>
    <TextField.Control />
  </TextField.Root>
  <Form.Actions>
    <Button type='submit'>Save</Button>
  </Form.Actions>
</Form.Root>;
```

<Canvas name="Playground" family="form" />

## Validation behaviour

`validationBehavior="native"` (the default) lets the browser block submission and show its own message; `"aria"` lets RAC mark fields invalid and focus the first offender, which is what you want with custom error slots.

## Form-level errors

Field errors belong to fields. Use `Form.Error` for network and server-side failures so they are announced once, at the top.

<Canvas name="WithServerError" family="form" />

## Tokens

| Variable              | Default                        |
| --------------------- | ------------------------------ |
| `--rdk-form__actions` | footer gap and alignment       |
| `--rdk-form__error`   | danger subtle surface + border |

## Accessibility

- Every field keeps its own `aria-describedby`/`aria-invalid` wiring; the form never rewrites it.
- `Form.Error` renders `role="alert"`, so it is announced without moving focus.
- Submit buttons are real `type="submit"` buttons so Enter in a text field submits.

## Composition recipes

**Settings form**

```tsx
<Form.Root onSubmit={save}>
  <TextField.Root
    name='name'
    isRequired
  >
    <TextField.Label>Name</TextField.Label>
    <TextField.Control />
  </TextField.Root>
  <Form.Actions>
    <Button type='submit'>Save</Button>
  </Form.Actions>
</Form.Root>
```

**Filter form with reset**

```tsx
<Form.Root onReset={clear}>
  <SearchField
    label='Query'
    name='q'
  />
  <Form.Actions>
    <Button
      type='reset'
      emphasis='ghost'
    >
      Reset
    </Button>
    <Button type='submit'>Apply</Button>
  </Form.Actions>
</Form.Root>
```

**Server failure**

```tsx
<Form.Root onSubmit={save}>
  <Form.Error>We could not reach the server.</Form.Error>
  <Form.Actions>
    <Button type='submit'>Retry</Button>
  </Form.Actions>
</Form.Root>
```

## Do / Don't

| Do                              | Don't                                               |
| ------------------------------- | --------------------------------------------------- |
| Let the form own validation     | Validate in each field's onBlur and duplicate it    |
| Put server errors in Form.Error | Attach a network error to the email field           |
| Keep Actions right-aligned      | Mix primary and destructive buttons without spacing |

## Related

Components/TextField · Components/NumberField · Components/Checkbox · guides/forms
