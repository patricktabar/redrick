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
| `Select.Error`   | `FieldError`  | the message under the trigger while the field is invalid  |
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
</Select.Root>
```

<Canvas name="Playground" family="select" />

## Placeholder

Without `defaultValue` or `value` the trigger renders `data-placeholder` and the value text switches to the muted colour.

<Canvas name="WithPlaceholder" family="select" />

## Disabled

<Canvas name="Disabled" family="select" />

## Invalid

`isInvalid` on `Select.Root` (both single and `selectionMode='multiple'`) turns the trigger border to
`--rdk-tone-danger-border`, the same rule `TextField`'s control carries, and puts `aria-invalid="true"` and
`data-invalid="true"` on the trigger — not just on the root where React Aria puts it. `Select.Error` is the
message under the trigger: it renders only while invalid, and the trigger's `aria-describedby` points at it,
so a screen reader hears it through the control. Do not add a second `role="alert"` element next to it.

```tsx
<Select.Root isInvalid>
  <Select.Label>Country</Select.Label>
  <Select.Trigger>
    <Select.Value />
  </Select.Trigger>
  <Select.Error>Choose a country</Select.Error>
  <Select.Popover>
    <Select.List>
      <Select.Item id='it'>Italy</Select.Item>
    </Select.List>
  </Select.Popover>
</Select.Root>
```

<Canvas name="Invalid" family="select" />

## Rich items

An option's children can be rich content — a `Persona` with avatar, name and description, for example. Set
`textValue` to the plain name so `Select.Value` (and typeahead) shows "Anna Rossi" instead of the concatenated
text of the children. Use `Persona` `size='sm'` for compact option rows.

```tsx
<Select.Item
  id='anna'
  textValue='Anna Rossi'
>
  <Persona
    name='Anna Rossi'
    description='Product designer · Milan'
    initials='AR'
    size='sm'
  />
</Select.Item>
```

<Canvas name="RichItems" family="select" />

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

| variable                     | default                               | for                                                                                                                                    |
| ---------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `--rdk-select-min`           | `calc(96px * var(--rdk-scale-space))` | the floor that keeps a trigger from collapsing to a chevron. A 104px pill inside a toolbar, or a picker in a 64px track, sets its own. |
| `--rdk-space-control-height` | the size step                         | the trigger's block size, when the row it sits in is 24px and the form step is 32.                                                     |

```tsx
<Select.Root
  aria-label='VAT rate'
  style={{ '--rdk-select-min': '104px', '--rdk-space-control-height': '24px' }}
>
  …
</Select.Root>
```

The 180px these replaced was a form-field floor applied to every trigger, including ones that are not form fields.

## Not yet

- **Async loading.** No spinner row and no "load more".
- **Sections.** Items are flat; `Select.Separator` splits a list but there is no section part.
- **Empty state.** A list with no items renders as an empty popover.
- **Virtualisation.** Long lists render every item.

## The trailing edge is one slot

An option's right edge belongs to the family, not to whoever appends a `<span>`: the multi-select tick and any detail share
it. `Select.ItemDetail` is that detail — a facet count, a size, a keyboard shortcut — muted, in `label-sm`, with **tabular
numerals** so a column of `4`, `17`, `26` lines up instead of reading ragged.

The tick is a real element in the same slot, not an `::after`, and it is rendered in **every** variant and hidden until
selected. That is what makes a consumer's markup position-stable: a filter that starts single-select and later grows to
multiple keeps the same children, and a detail never jumps from the left of the label to the right of the row.

```tsx
<Select.Item id='cantiere'>
  Cantiere
  <Select.ItemDetail>17</Select.ItemDetail>
</Select.Item>
```

The row is `Toolbar` + `SearchField` + `Select` + `Select` — there is no `filter` family and none is needed; what the recipe
was missing was this slot.

## Multiple

`selectionMode='multiple'` is a **parts model**, not one fixed layout. The parts are `Select.Label`,
`Select.Field`, `Select.Tags`, `Select.Trigger`, `Select.Popover`, `Select.List` and `Select.Error`; place them
where the screen needs them. `Select.Tags` renders the selected values as removable tags; omit it and the
selection lives only in the dropdown's ticks.

Chips inside one field surface:

```tsx
<Select.Root
  selectionMode='multiple'
  items={items}
>
  <Select.Label>Categoria</Select.Label>
  <Select.Field>
    <Select.Tags />
    <Select.Trigger>Aggiungi</Select.Trigger>
  </Select.Field>
  <Select.Popover>
    <Select.List>{/* Select.Item … */}</Select.List>
  </Select.Popover>
</Select.Root>
```

Tags outside the field, or no tags at all:

```tsx
<Select.Label>Categoria</Select.Label>
<Select.Field>
  <Select.Trigger>Aggiungi</Select.Trigger>
</Select.Field>
<Select.Tags />
```

- `Select.Field` owns the border and focus ring; the trigger inside it is borderless. Without `Select.Field`
  the trigger is a normal bordered field, as in single Select.
- `Select.Tags` is a `TagGroup` of the selected values; removal calls `onSelectionChange` and keeps the list
  open. Pass `size` to change the tag size (default `sm`).
- Escape closes the popover and returns focus to the trigger; a pointer down outside the root and the popover
  closes it; opening another multiple Select closes the one that was open.
- The list stays open while toggling so choosing four values is not four openings.

## Related

Components/ComboBox · Components/Radio · Components/Menu

## Shape and surface

The single trigger and the multiple field take `shape='rounded' | 'pill'` and `surface='solid' |
'glass'`. A pill field rounds its field surface and trigger; selected tags keep their own shape. Glass
uses `--rdk-color-glass`, `--rdk-color-glass-border`, `--rdk-color-glass-highlight` and
`--rdk-blur-surface`, with the solid `--rdk-color-bg-surface` fallback. The popover stays its own
surface.

<Canvas name="ShapeAndSurface" family="select" />

| Attribute      | Values                       | Where         |
| -------------- | ---------------------------- | ------------- |
| `data-shape`   | `rounded` (default) · `pill` | `Select.Root` |
| `data-surface` | `solid` (default) · `glass`  | `Select.Root` |
