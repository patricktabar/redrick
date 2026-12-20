---
title: ListBox
---

# ListBox

## ListBox

## Purpose

A standalone list of options with keyboard navigation. Select, ComboBox and Menu compose it inside a Popover; use it directly when the list belongs in the page and the user reads it, rather than picks from it.

## Anatomy

| Part                               | RAC export                | Responsibility                                   |
| ---------------------------------- | ------------------------- | ------------------------------------------------ |
| `ListBox.Root`                     | `ListBox`                 | collection, selection mode, `onAction`           |
| `ListBox.Item`                     | `ListBoxItem`             | one option; `id` is the value, text is the label |
| `ListBox.Section / .SectionHeader` | `ListBoxSection / Header` | grouping                                         |
| `ListBox.Separator`                | `Separator`               | divider between groups                           |

## Usage

```tsx

<ListBox.Root
  aria-label='Projects'
  selectionMode='single'
>
  <ListBox.Item id='1'>Apollo</ListBox.Item>
  <ListBox.Item id='2'>Borealis</ListBox.Item>
</ListBox.Root>;
```

<Canvas name="Playground" family="list-box" />

## Sections

<Canvas name="Sections" family="list-box" />

## Tokens

| Variable                   | Default                 |
| -------------------------- | ----------------------- |
| `--rdk-listbox__item`      | item padding and radius |
| `--rdk-tone-accent-subtle` | focused row             |

## Accessibility

- Role is `listbox` with `option` children; arrow keys move, typeahead jumps by label.
- `onAction(key, value)` fires on Enter or click — the key is the first argument.
- Disabled options stay in the DOM with `aria-disabled` so the list length does not shift.

## Composition recipes

**Inline project picker**

````tsx
<ListBox.Root aria-label="Projects">
  <ListBox.Item id="1">Apollo</ListBox.Item>
</ListBox.Root>```

**Grouped options**

```tsx
<ListBox.Section><ListBox.SectionHeader>Active</ListBox.SectionHeader>…</ListBox.Section>```

**Inside a popover**

```tsx
<Popover.Root><Popover.Panel><ListBox.Root aria-label="Projects">…</ListBox.Root></Popover.Panel></Popover.Root>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use it for reading lists | Use it for commands — that is Menu |
| Keep ids stable | Derive ids from array index |
| Give the list a name | Leave `aria-label` off |

## Related

Components/Select · Components/Menu · Components/GridList
````
