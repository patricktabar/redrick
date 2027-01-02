---
title: ComboBox
---

# ComboBox

## ComboBox

## Purpose

A text input that filters a list as you type. Use it when the option set is long, remote, or the user may not know the exact label — but still must pick from a known set. For free text, use TextField.

## Anatomy

| Part                    | RAC export              | Responsibility                                         |
| ----------------------- | ----------------------- | ------------------------------------------------------ |
| `ComboBox.Root`         | `ComboBox`              | query, selection, filtering                            |
| `ComboBox.Label`        | `Label`                 | names the input                                        |
| `ComboBox.Group`        | `Group`                 | the bordered row; `data-focus-within`                  |
| `ComboBox.Input`        | `Input`                 | `role=combobox`; typing opens the list                 |
| `ComboBox.Toggle`       | `Button`                | opens the full list without typing                     |
| `ComboBox.Popover`      | `Popover`               | anchored list, `min-inline-size: var(--trigger-width)` |
| `ComboBox.List / .Item` | `ListBox / ListBoxItem` | filtered options                                       |

## Usage

```tsx
<ComboBox.Root>
  <ComboBox.Label>City</ComboBox.Label>
  <ComboBox.Group>
    <ComboBox.Input placeholder='Start typing' />
    <ComboBox.Toggle />
  </ComboBox.Group>
  <ComboBox.Popover>
    <ComboBox.List>
      <ComboBox.Item id='berlin'>Berlin</ComboBox.Item>
    </ComboBox.List>
  </ComboBox.Popover>
</ComboBox.Root>
```

<Canvas name="Playground" family="combo-box" />

## Selected value

The input text becomes the selected label; `data-selected` marks the option in the list.

<Canvas name="Selected" family="combo-box" />

## Disabled

<Canvas name="Disabled" family="combo-box" />

## Rich items

An option's children can be rich content — a `Persona` with avatar, name and description, for example. Set
`textValue` to the plain name so the selected value in the input (and typeahead) is "Anna Rossi" instead of the
concatenated text of the children. Use `Persona` `size='sm'` for compact option rows.

```tsx
<ComboBox.Item
  id='anna'
  textValue='Anna Rossi'
>
  <Persona
    name='Anna Rossi'
    description='Product designer · Milan'
    initials='AR'
    size='sm'
  />
</ComboBox.Item>
```

<Canvas name="RichItems" family="combo-box" />

In the multiple variant the options come from `items`, whose `label` still drives filtering, tags and
`textValue`; pass `renderItem` to paint rich content for each option.

```tsx
<ComboBox.Root
  selectionMode='multiple'
  items={[{ id: 'anna', label: 'Anna Rossi' }]}
  renderItem={(item) => (
    <Persona
      name={item.label}
      size='sm'
    />
  )}
>
  …
</ComboBox.Root>
```

<Canvas name="RichMultiple" family="combo-box" />

## Multiple parts

The multiple variant uses the same parts model as multiple `Select`: `ComboBox.Tags` is a separate part, so the consumer decides whether chips sit inside `ComboBox.Group` (the default composition), outside it, or not at all (selection only in the dropdown). `ComboBox.Group` no longer renders tags by itself.

```tsx
<ComboBox.Root
  selectionMode='multiple'
  items={items}
>
  <ComboBox.Label>Assignees</ComboBox.Label>
  <ComboBox.Group>
    <ComboBox.Tags />
    <ComboBox.Input />
  </ComboBox.Group>
  <ComboBox.Popover />
</ComboBox.Root>
```

Escape closes the popover and returns focus to the input; a pointer down outside the root and the popover closes it; focus moving into a dialog/overlay closes it; opening another multiple Select or ComboBox closes the one that was open.

## Tokens

| Variable                 | Default                |
| ------------------------ | ---------------------- |
| `--rdk-combobox__group`  | height, border, radius |
| `--rdk-combobox__input`  | transparent input      |
| `--rdk-combobox__toggle` | 24px chevron button    |

## Accessibility

- The input carries `role="combobox"`, `aria-expanded` and `aria-controls` pointing at the listbox.
- Typing opens the list and filters; clicking the field alone does not — the toggle does.
- Label the control; a placeholder is not a name.

## Composition recipes

**Pick a country**

```tsx
<ComboBox.Root>
  <ComboBox.Label>Country</ComboBox.Label>
  <ComboBox.Group>
    <ComboBox.Input />
    <ComboBox.Toggle />
  </ComboBox.Group>
  <ComboBox.Popover>
    <ComboBox.List>
      <ComboBox.Item id='pt'>Portugal</ComboBox.Item>
    </ComboBox.List>
  </ComboBox.Popover>
</ComboBox.Root>
```

**Async search**

```tsx
<ComboBox.Root onInputChange={search}>
  <ComboBox.Label>Customer</ComboBox.Label>
  <ComboBox.Group>
    <ComboBox.Input />
    <ComboBox.Toggle />
  </ComboBox.Group>
  <ComboBox.Popover>
    <ComboBox.List>
      {results.map((r) => (
        <ComboBox.Item
          key={r.id}
          id={r.id}
        >
          {r.name}
        </ComboBox.Item>
      ))}
    </ComboBox.List>
  </ComboBox.Popover>
</ComboBox.Root>
```

**Allows custom value**

```tsx
<ComboBox.Root
  allowsCustomValue
  menuTrigger='focus'
>
  <ComboBox.Label>Tag</ComboBox.Label>
  <ComboBox.Group>
    <ComboBox.Input />
    <ComboBox.Toggle />
  </ComboBox.Group>
</ComboBox.Root>
```

## Do / Don't

| Do                                       | Don't                      |
| ---------------------------------------- | -------------------------- |
| Use ComboBox for long or remote lists    | Use it for 3 fixed options |
| Debounce `onInputChange` for remote data | Query on every keystroke   |
| Keep `id` stable and semantic            | Use array indices as ids   |

## Not yet

- **Async loading.** No spinner while results load, no "load more" at the end.
- **Empty state.** No "no results" row.
- **Multiple values.** One value per field; multi-select chips are not built.
- **Creatable values.** The list is the only source of a value.

## Related

Components/Select · Components/SearchField · Components/Autocomplete (next)

## Shape and surface

`ComboBox.Root` takes `shape='rounded' | 'pill'` and `surface='solid' | 'glass'`; the group paints the
fill and the shared sheen, while the listbox stays a solid popover. Glass uses the existing trio and
`--rdk-blur-surface` with the `@supports not (backdrop-filter: blur(1px))` fallback to
`--rdk-color-bg-surface`. Tags in multiple mode keep their own shape.

<Canvas name="ShapeAndSurface" family="combo-box" />

| Attribute      | Values                       | Where           |
| -------------- | ---------------------------- | --------------- |
| `data-shape`   | `rounded` (default) · `pill` | `ComboBox.Root` |
| `data-surface` | `solid` (default) · `glass`  | `ComboBox.Root` |
