---
title: NumberField
---

# NumberField

## NumberField

## Purpose

Numeric input with steppers. For free-form numbers (prices, IDs) use TextField with `inputMode="numeric"`; this family is for quantities the user nudges.

## Anatomy

| Part | RAC export | Responsibility |
| ------------------------------------ | ---------------------- | ------------------------------------------------------------------ | ----------------------------- |
| `NumberField.Root` | `NumberField` | state, min/max, step |
| `NumberField.Label` | `Label` | htmlFor wiring |
| `NumberField.Group` | `Group` | the bordered row; publishes `data-focus-within` and `data-invalid` |
| `NumberField.Input` | `Input` | `role=spinbutton`, tabular numerals |
| `NumberField.Increment / .Decrement` | `Button slot=increment | decrement` | keyboard and pointer steppers |

## Usage

```tsx
<NumberField.Root
  defaultValue={2}
  minValue={0}
  maxValue={10}
>
  <NumberField.Label>Quantity</NumberField.Label>
  <NumberField.Group>
    <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
    <NumberField.Input />
    <NumberField.Increment slot='increment'>+</NumberField.Increment>
  </NumberField.Group>
</NumberField.Root>
```

<Canvas name="Playground" family="number-field" />

## Validation

`minValue`/`maxValue` clamp on blur and the error slot explains the limit.

<Canvas name="Invalid" family="number-field" />

## Description

<Canvas name="WithDescription" family="number-field" />

## Tokens

| Variable                | Default                    |
| ----------------------- | -------------------------- |
| `--rdk-number__group`   | border + radius of the row |
| `--rdk-number__stepper` | 32px square stepper        |
| `--rdk-field__error`    | danger text                |

## Accessibility

- Values are announced as a spinbutton; Up/Down arrows step, Home/End jump to the bounds.
- The input is right-sized to its digits but never resizes on typing, to avoid layout shift.
- Always set `minValue` when zero or negatives are meaningless.

## Composition recipes

**Quantity in a cart**

```tsx
<NumberField.Root
  defaultValue={1}
  minValue={1}
  maxValue={99}
>
  <NumberField.Label>Quantity</NumberField.Label>
  <NumberField.Group>
    <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
    <NumberField.Input />
    <NumberField.Increment slot='increment'>+</NumberField.Increment>
  </NumberField.Group>
</NumberField.Root>
```

**Seats with a plan limit**

```tsx
<NumberField.Root
  maxValue={10}
  isRequired
>
  <NumberField.Label>Seats</NumberField.Label>
  <NumberField.Group>
    <NumberField.Input />
  </NumberField.Group>
  <NumberField.Error>Maximum 10 seats.</NumberField.Error>
</NumberField.Root>
```

**Percentage**

```tsx
<NumberField.Root
  minValue={0}
  maxValue={100}
  defaultValue={20}
>
  <NumberField.Label>Discount %</NumberField.Label>
  <NumberField.Group>
    <NumberField.Input />
  </NumberField.Group>
</NumberField.Root>
```

## Do / Don't

| Do                                 | Don't                                       |
| ---------------------------------- | ------------------------------------------- |
| Use steppers for small adjustments | Use a number field for free-form money      |
| Clamp with min/max                 | Let invalid values through                  |
| Explain limits in the error        | Rely on the spinner refusing input silently |

## Related

Components/TextField · Components/Slider · Components/Form (next)

## Shape and surface

`NumberField.Root` takes `shape='rounded' | 'pill'` and `surface='solid' | 'glass'`. The pill corner
rounds the group and steppers; glass fills the group with the existing glass trio and
`--rdk-blur-surface`, falling back to `--rdk-color-bg-surface` when `backdrop-filter` is unsupported.

<Canvas name="ShapeAndSurface" family="number-field" />

| Attribute      | Values                       | Where              |
| -------------- | ---------------------------- | ------------------ |
| `data-shape`   | `rounded` (default) · `pill` | `NumberField.Root` |
| `data-surface` | `solid` (default) · `glass`  | `NumberField.Root` |
