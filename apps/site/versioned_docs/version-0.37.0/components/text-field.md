---
title: TextField
---

# TextField

## Purpose

Collects a single line of text. It owns the accessibility wiring — label association, description, error,
required — so consumers cannot forget it. Use `TextArea` for multi-line, `SearchField` for filtering,
`NumberField` for numeric input.

## Anatomy

| Part                    | RAC export                | Responsibility                                            |
| ----------------------- | ------------------------- | --------------------------------------------------------- |
| `TextField.Root`        | `TextField`               | context: id, validity, required, disabled                 |
| `TextField.Label`       | `Label`                   | `htmlFor` wiring                                          |
| `TextField.Control`     | `Input`                   | `id`, `aria-describedby`, `aria-invalid`, `aria-required` |
| `TextField.Description` | `Text slot="description"` | joins `aria-describedby`                                  |
| `TextField.Error`       | `FieldError`              | replaces the description when invalid                     |

## Usage

```tsx
<TextField.Root>
  <TextField.Label>Email</TextField.Label>
  <TextField.Control type='email' />
  <TextField.Description>We never share it.</TextField.Description>
</TextField.Root>
```

<Canvas name="Playground" family="text-field" />

## Description and error

A description is persistent help; an error replaces it while the field is invalid. Both are referenced by
`aria-describedby`, so a screen reader announces them without the user leaving the field.

<Canvas name="WithDescription" family="text-field" />

<Canvas name="Invalid" family="text-field" />

## Required

`isRequired` sets the native `required` attribute _and_ `aria-required`, so both native validation and AT agree.

<Canvas name="Required" family="text-field" />

## Sizes

`sm` 28px · `md` 32px · `lg` 40px, multiplied by `--rdk-scale-space`. Fields stop at `lg` on purpose — `xs` and `xl` belong to buttons and actions, where a control does not have to hold typed text.

<Canvas name="Sizes" family="text-field" />

## States

| State         | Attribute            | Result                     |
| ------------- | -------------------- | -------------------------- |
| hover         | `data-hovered`       | border → `border-strong`   |
| focus-visible | `data-focus-visible` | 2px ring, 1px offset       |
| invalid       | `data-invalid`       | danger border, error text  |
| disabled      | `data-disabled`      | 50% opacity, not focusable |

<Canvas name="Disabled" family="text-field" />

## Waiting and revealing

Two states a hand-rolled field always gets wrong, so they are props:

| Prop         | On                                  | What it does                                                                                                                                      |
| ------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isPending`  | `TextField.Root`                    | spinner at the trailing edge, `aria-busy` on the control, field stays editable — freezing input on every round trip is a field nobody can type in |
| `revealable` | `TextField.Root`, `type='password'` | adds a show/hide toggle with `aria-pressed`; the value survives the flip. Opt-in, because revealing a credential is a policy, not a nicety        |

`TextField.Pending` and `TextField.Reveal` still exist: place one yourself and the root stops drawing
its own, which is what you want when the affordance belongs somewhere else in the group.

<Canvas name="Pending" family="text-field" />

<Canvas name="Password" family="text-field" />

## Tokens

| Variable                 | Default                      |
| ------------------------ | ---------------------------- |
| `--rdk-field-border`     | `--rdk-color-border-default` |
| `--rdk-field-radius`     | `--rdk-radius-control`       |
| `--rdk-field-height`     | `32px × --rdk-scale-space`   |
| `--rdk-field-padding-x`  | `--rdk-space-200`            |
| `--rdk-field-control-bg` | `--rdk-color-bg-surface`     |
| `--rdk-field-gap`        | `--rdk-space-field-gap`      |

## Accessibility

- The label is a real `<label for>`, not a placeholder — placeholders disappear on input.
- Errors are announced because they are referenced, not because they are red.
- `aria-invalid` is set from `isInvalid`, never inferred from styling.
- Required fields are marked for both native validation and assistive tech.

## Composition recipes

**Two-column form row**

```tsx
<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
  <TextField.Root>
    <TextField.Label>First name</TextField.Label>
    <TextField.Control />
  </TextField.Root>
  <TextField.Root>
    <TextField.Label>Last name</TextField.Label>
    <TextField.Control />
  </TextField.Root>
</div>
```

**Inline search-like filter with a hint**

```tsx
<TextField.Root>
  <TextField.Label>Invoice ID</TextField.Label>
  <TextField.Control placeholder='INV-1042' />
  <TextField.Description>Case sensitive.</TextField.Description>
</TextField.Root>
```

**Validation summary in a form**

```tsx
<TextField.Root
  isInvalid
  isRequired
>
  <TextField.Label>Email</TextField.Label>
  <TextField.Control type='email' />
  <TextField.Error>We need a valid address to send receipts.</TextField.Error>
</TextField.Root>
```

## Do / Don't

| Do                               | Don't                                   |
| -------------------------------- | --------------------------------------- |
| Always render a `Label`          | Use a placeholder as the label          |
| Use `Description` for help       | Put the hint inside the placeholder     |
| Show errors after blur or submit | Shout `isInvalid` before the user types |
| One control per field            | Stuff two inputs into one Root          |

## Related

Components/TextArea (next) · Components/SearchField (next) · guides/i18n

## Shape and surface

`TextField.Root` takes `shape='rounded' | 'pill'` and `surface='solid' | 'glass'`. The shape reaches the
control, group, clear button and addons; the surface frosts the field fill with the existing glass trio
and falls back to `--rdk-color-bg-surface` without `backdrop-filter`. `TextArea` intentionally does not
take either axis.

```tsx
<TextField.Root
  shape='pill'
  surface='glass'
  defaultValue='ada@example.com'
>
  <TextField.Label>Work email</TextField.Label>
  <TextField.Group>
    <TextField.Addon>@</TextField.Addon>
    <TextField.Control type='email' />
    <TextField.Clear />
  </TextField.Group>
</TextField.Root>
```

<Canvas name="ShapeAndSurface" family="text-field" />

| Attribute              | Values                       | Where                                 |
| ---------------------- | ---------------------------- | ------------------------------------- |
| `data-shape`           | `rounded` (default) · `pill` | field root                            |
| `data-surface`         | `solid` (default) · `glass`  | field root                            |
| `data-rdk-field-glass` | `true`                       | group/control painting the glass fill |
