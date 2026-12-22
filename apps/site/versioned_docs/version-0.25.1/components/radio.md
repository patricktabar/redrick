---
title: Radio
---

# Radio

## Radio

## Purpose

Chooses exactly one option from a short, visible list. If the list is longer than ~7 items or remote, use a Select; if options are independent, use Checkbox.

## Anatomy

| Part         | RAC export   | Responsibility                                                     |
| ------------ | ------------ | ------------------------------------------------------------------ |
| `Radio`      | `Radio`      | label wrapper + `role=radio`, publishes `data-selected`            |
| `__circle`   | `—`          | 16px circle; the selected state is a thick border, not a drawn dot |
| `RadioGroup` | `RadioGroup` | keeps one value, provides the group name and orientation           |

## Usage

```tsx

<RadioGroup
  aria-label='Billing period'
  defaultValue='monthly'
>
  <Radio value='monthly'>Monthly</Radio>
  <Radio value='yearly'>Yearly</Radio>
</RadioGroup>;
```

<Canvas name="Playground" family="radio" />

## States

| State         | Attribute            | Result                       |
| ------------- | -------------------- | ---------------------------- |
| selected      | `data-selected`      | accent border, 5px thickness |
| focus-visible | `data-focus-visible` | ring around the circle       |
| disabled      | `data-disabled`      | 50% opacity (group or item)  |

<Canvas name="Selected" family="radio" />

<Canvas name="Disabled" family="radio" />

## In context

When the whole card is the target, the card supplies the border and the radio only the choice.

<Canvas name="InCard" family="radio" />

## Tokens

| Variable             | Default                   |
| -------------------- | ------------------------- |
| `--rdk-radio-size`   | 16px × --rdk-scale-space  |
| `--rdk-radio-on`     | --rdk-tone-accent-solid   |
| `--rdk-radio-border` | --rdk-color-border-strong |

## Accessibility

- Arrow keys move the selection inside a group — RAC implements roving focus.
- A group must have a name: `aria-label` or a visible label referenced by `aria-labelledby`.
- Never preselect an option the user must consciously choose (e.g. a data-sharing consent).

## Composition recipes

**Billing period**

```tsx
<RadioGroup
  aria-label='Billing'
  defaultValue='monthly'
>
  <Radio value='monthly'>Monthly</Radio>
  <Radio value='yearly'>Yearly (save 20%)</Radio>
</RadioGroup>
```

**Plan cards**

```tsx
<RadioGroup aria-label='Plan'>
  <Radio value='solo'>Solo — 1 seat</Radio>
  <Radio value='team'>Team — 5 seats</Radio>
</RadioGroup>
```

**Disabled option with explanation**

```tsx
<RadioGroup
  aria-label='Region'
  defaultValue='eu'
>
  <Radio value='eu'>Europe</Radio>
  <Radio
    value='us'
    isDisabled
  >
    United States (not available)
  </Radio>
</RadioGroup>
```

## Do / Don't

| Do                                  | Don't                                    |
| ----------------------------------- | ---------------------------------------- |
| Keep options visible                | Hide choices behind a select for 3 items |
| Use the group name for the question | Name each radio after the question       |
| Preselect the safe default          | Preselect consent                        |

## Related

Components/Checkbox · Components/Select (next) · Components/Switch
