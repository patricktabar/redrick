---
title: Checkbox
---

# Checkbox

## Checkbox

## Purpose

Selects zero or more options, usually inside a form that is submitted later. For an immediate setting use Switch; for one-of-many use Radio.

## Anatomy

| Part            | RAC export      | Responsibility                                                                    |
| --------------- | --------------- | --------------------------------------------------------------------------------- |
| `Checkbox`      | `Checkbox`      | label wrapper + `role=checkbox`, publishes `data-selected` / `data-indeterminate` |
| `__box`         | `—`             | 16px box, check or dash drawn in CSS                                              |
| `CheckboxGroup` | `CheckboxGroup` | groups options under one label                                                    |

## Usage

```tsx

<CheckboxGroup aria-label='Channels'>
  <Checkbox defaultSelected>Email</Checkbox>
  <Checkbox>SMS</Checkbox>
</CheckboxGroup>;
```

<Canvas name="Playground" family="checkbox" />

## States

| State         | Attribute            | Result                                     |
| ------------- | -------------------- | ------------------------------------------ |
| selected      | `data-selected`      | accent fill + check mark                   |
| indeterminate | `data-indeterminate` | accent fill + dash, `aria-checked="mixed"` |
| focus-visible | `data-focus-visible` | ring around the box                        |
| disabled      | `data-disabled`      | 50% opacity                                |

<Canvas name="Selected" family="checkbox" />

<Canvas name="Indeterminate" family="checkbox" />

## Groups

A group needs a name: `aria-label`, or a visible heading referenced by `aria-labelledby`.

<Canvas name="Group" family="checkbox" />

## Tokens

| Variable                | Default                  |
| ----------------------- | ------------------------ |
| `--rdk-checkbox-size`   | 16px × --rdk-scale-space |
| `--rdk-checkbox-radius` | --rdk-radius-sm          |
| `--rdk-checkbox-bg-on`  | --rdk-tone-accent-solid  |

## Accessibility

- The mark is drawn in CSS, not with an icon font, so it inherits the on-colour token.
- Indeterminate is visual + `aria-checked="mixed"`; it is not a third value in your state.
- Target size is 16px box but the whole label is clickable — keep labels short enough to stay clickable.

## Composition recipes

**Filter list**

```tsx
<CheckboxGroup aria-label='Status'>
  <Checkbox defaultSelected>Open</Checkbox>
  <Checkbox>Closed</Checkbox>
</CheckboxGroup>
```

**Select all with indeterminate**

```tsx
<Checkbox isIndeterminate>Select all</Checkbox>
<Checkbox defaultSelected>Row one</Checkbox>
<Checkbox>Row two</Checkbox>
```

**Terms consent**

```tsx
<Checkbox isRequired>I accept the terms</Checkbox>
```

## Do / Don't

| Do                                      | Don't                                    |
| --------------------------------------- | ---------------------------------------- |
| Group related options                   | Scatter checkboxes without a group label |
| Use indeterminate for partial selection | Use it as a real value                   |
| Let the label be the click target       | Make only the 16px box clickable         |

## Related

Components/Switch · Components/Radio (next) · Components/Table (selection)
