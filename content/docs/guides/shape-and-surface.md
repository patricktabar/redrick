---
title: Shape and surface
---

# Shape and surface

Two props that other components will grow, and the rule each one follows. Written before the second
implementation, because a pattern invented twice is two patterns.

## `shape` — a form travels to controls, never to data

```tsx
<Toolbar.Root
  floating
  shape='pill'
>
  …
</Toolbar.Root>
```

`rounded` (default) is `--rdk-radius-lg`, the same corner as a card or a popover. `pill` is the fully round
shape. **The shape propagates from a container to the controls inside it that you press — and stops there.**

| Where it travels                                      | Where it must not                               |
| ----------------------------------------------------- | ----------------------------------------------- |
| `Toolbar` floating → buttons, toggles, menu triggers  | `TagsInput` chips — they are data, not controls |
| `SegmentedControl` track → items (the reference case) | `Calendar` cells — a grid, not a shape          |
| `ToggleButtonGroup` → its buttons                     | `Tabs` panels — content                         |
| `SplitButton` → primary and toggle, seam included     | `DescriptionList` — text                        |
| `SearchField` → its clear button                      | `Rating` — glyphs at their own size             |

### How the radius reaches the child

A child control **declares** its radius token on itself (`--rdk-button-radius`), so inheriting a value from
the container loses to that local declaration. The fix is one more class on the descendant selector — never
`!important`, never `*`:

```css
.rdk-toolbar--floating-pill .rdk-button {
  --rdk-button-radius: var(--rdk-radius-pill);
}
```

Measured: bar `9999px`, buttons `9999px`, concentric with an even gap; bar `12px`, buttons `8px`.

## `surface` — glass is for what floats over content

```tsx
<Toolbar.Root
  floating
  surface='glass'
>
  …
</Toolbar.Root>
```

`solid` (default) is the system's surface. `glass` is the existing trio — `--rdk-color-glass`,
`--rdk-color-glass-border`, `--rdk-color-glass-highlight` — over `backdrop-filter: blur(--rdk-blur-surface)`,
which is 8px.

Glass says **"this is above what you were reading"**. It stops being true when nothing is underneath.

| Applies                   | Why                                                         | Does not apply                | Why                                                                        |
| ------------------------- | ----------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------- |
| `Toolbar` floating        | sits over a scrolling list, and the blur is the message     | `Tooltip`                     | already solid-dark for contrast; glass makes it unreadable on a light page |
| `Popover`, `Menu.Popover` | overlays with content behind                                | `Toast`                       | must stay legible over any page, including a busy one                      |
| `Sheet`                   | the dialog's sibling                                        | `Combobox` / `Select` listbox | a list you scroll; the blur is noise behind text                           |
| `FloatingPanel`           | floating by definition                                      | `Card`, `Tile`                | nothing is underneath them                                                 |
| `Dialog`                  | already has an internal variant; the prop makes it official | `Table` sticky header         | rows scroll under it — that is transparency, not glass                     |

### Always a fallback

```css
@supports not (backdrop-filter: blur(1px)) {
  .rdk-surface-glass {
    background: var(--rdk-color-bg-surface);
  }
}
```

Two more constraints: `backdrop-filter` costs real GPU time over large areas, so glass is for bars and
panels, not for full-page scrims; and text over glass needs a solid token for its ink, never a tint of the
backdrop.

## Why these live together

Both are _modes_, not families: a shape and a surface applied to a component that already exists. One prop
each, one attribute on the DOM, one rule written down — the alternative is a `PillToolbar`, a `GlassPopover`
and a third of each in a year.

## Fields — the same two axes on single-line controls

The single-line field families take the same two props: `SearchField`, `TextField`, `Select` /
`ComboBox` triggers, `NumberField`, `DateField`, `TimeField` and `PromptInput`. `TextArea` and
`CodeEditor` do not: they are multi-line editors, not a bar floating in a header.

| Prop      | Values                | Default     | What it changes                                                                                                |
| --------- | --------------------- | ----------- | -------------------------------------------------------------------------------------------------------------- |
| `shape`   | `'rounded' \| 'pill'` | `'rounded'` | the control corner; `pill` is `--rdk-radius-pill`, and travels to the clear button and addons inside the field |
| `surface` | `'solid' \| 'glass'`  | `'solid'`   | the fill; `glass` uses the existing trio and `backdrop-filter: blur(--rdk-blur-surface)`                       |

```tsx
<SearchField
  label='Search invoices'
  shape='pill'
  surface='glass'
  placeholder='Invoice ID or customer'
/>
```

**Shape travels to controls, never to data.** A pill field rounds its clear button and addons; tags
and chips inside a multiple `Select` or `ComboBox` keep their own shape.

**Glass is for a field floating over content** — a header, toolbar or search overlay. Text and
placeholder keep solid ink (`--rdk-color-fg-default` / `--rdk-color-fg-muted`), the focus ring stays
visible, and the solid surface is the fallback:

```css
@supports not (backdrop-filter: blur(1px)) {
  [data-rdk-field-glass] {
    background-color: var(--rdk-color-bg-surface);
    backdrop-filter: none;
  }
}
```

Do not put glass on a field inside a form or card on a flat surface: there is nothing behind it to
frost, and the blur only costs GPU time. The axes publish `data-shape` and `data-surface` on the field
root; the painted control carries `data-rdk-field-glass` when glass and `data-rdk-sheen='true'` for
the shared field sheen.
