---
title: Select
---

# Select

## Select

## Purpose

Picks one option from a list the user does not need to search. For more than ~15 options or remote data use ComboBox; for fewer than ~4 always-visible choices use Radio.

## Anatomy

| Part             | RAC export    | Responsibility                                            |
| ---------------- | ------------- | --------------------------------------------------------- |
| `Select.Root`    | `Select`      | selection state, name, placeholder                        |
| `Select.Label`   | `Label`       | `htmlFor` wiring                                          |
| `Select.Trigger` | `Button`      | opens the list; `aria-haspopup="listbox"`                 |
| `Select.Value`   | `SelectValue` | renders the selected option's text                        |
| `Select.Popover` | `Popover`     | anchored surface, `min-inline-size: var(--trigger-width)` |
| `Select.List`    | `ListBox`     | keyboard-navigable options                                |
| `Select.Item`    | `ListBoxItem` | one option; `id` is the value                             |

## Usage

```tsx

<Select.Root>
  <Select.Label>Plan</Select.Label>
  <Select.Trigger>
    <Select.Value />
  </Select.Trigger>
  <Select.Popover>
    <Select.List>
      <Select.Item id='solo'>Solo</Select.Item>
      <Select.Item id='team'>Team</Select.Item>
    </Select.List>
  </Select.Popover>
</Select.Root>;
```

<Canvas name="Playground" family="select" />

## Placeholder

Without `defaultValue` or `value` the trigger renders `data-placeholder` and the value text switches to the muted colour.

<Canvas name="WithPlaceholder" family="select" />

## Disabled

<Canvas name="Disabled" family="select" />

## Tokens

| Variable                | Default                   |
| ----------------------- | ------------------------- |
| `--rdk-select__trigger` | height, padding, border   |
| `--rdk-select__item`    | option padding and radius |
| `--rdk-radius-control`  | trigger radius            |

## Accessibility

- The trigger is a button with `aria-haspopup="listbox"` and `aria-expanded`; the list is a listbox.
- Typeahead: typing while focused jumps to the matching option.
- Always render a Label — the placeholder is not a name.

## Composition recipes

**Settings choice**

```tsx
<Select.Root defaultValue='eu'>
  <Select.Label>Region</Select.Label>
  <Select.Trigger>
    <Select.Value />
  </Select.Trigger>
  <Select.Popover>
    <Select.List>
      <Select.Item id='eu'>Europe</Select.Item>
    </Select.List>
  </Select.Popover>
</Select.Root>
```

**Grouped options**

```tsx
<Select.List>
  <Select.Section>
    <Select.SectionHeader>Personal</Select.SectionHeader>
    <Select.Item id='me'>My invoices</Select.Item>
  </Select.Section>
</Select.List>
```

**Required field in a form**

```tsx
<Select.Root
  name='plan'
  isRequired
>
  <Select.Label>Plan</Select.Label>
  <Select.Trigger>
    <Select.Value />
  </Select.Trigger>
</Select.Root>
```

## Do / Don't

| Do                                      | Don't                                |
| --------------------------------------- | ------------------------------------ |
| Use Select for known, short lists       | Use it for 100 remote records        |
| Always render a Label                   | Use the placeholder as the only name |
| Set `id` to the value you want in state | Map ids back to values on submit     |

## Fitting a trigger that is not a form field

Two variables, both set on the instance — no new prop, no size name:

| variable | default | for |
| --- | --- | --- |
| `--rdk-select-min` | `calc(96px * var(--rdk-scale-space))` | the floor that keeps a trigger from collapsing to a chevron. A 104px pill inside a toolbar, or a picker in a 64px track, sets its own. |
| `--rdk-space-control-height` | the size step | the trigger's block size, when the row it sits in is 24px and the form step is 32. |

```tsx
<Select.Root aria-label='VAT rate' style={{ '--rdk-select-min': '104px', '--rdk-space-control-height': '24px' }}>
  …
</Select.Root>
```

The 180px these replaced was a form-field floor applied to every trigger, including ones that are not form fields.

## Not yet

- **Async loading.** No spinner row and no "load more".
- **Sections.** Items are flat; `Select.Separator` splits a list but there is no section part.
- **Empty state.** A list with no items renders as an empty popover.
- **Virtualisation.** Long lists render every item.

## Related

Components/ComboBox · Components/Radio · Components/Menu
