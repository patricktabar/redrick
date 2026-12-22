---
title: Shape and surface
---

# Shape and surface

Two props that other components will grow, and the rule each one follows. Written before the second
implementation, because a pattern invented twice is two patterns.

## `shape` — a form travels to controls, never to data

```tsx
<Toolbar.Root floating shape='pill'>…</Toolbar.Root>
```

`rounded` (default) is `--rdk-radius-lg`, the same corner as a card or a popover. `pill` is the fully round
shape. **The shape propagates from a container to the controls inside it that you press — and stops there.**

| Where it travels | Where it must not |
| --- | --- |
| `Toolbar` floating → buttons, toggles, menu triggers | `TagsInput` chips — they are data, not controls |
| `SegmentedControl` track → items (the reference case) | `Calendar` cells — a grid, not a shape |
| `ToggleButtonGroup` → its buttons | `Tabs` panels — content |
| `SplitButton` → primary and toggle, seam included | `DescriptionList` — text |
| `SearchField` → its clear button | `Rating` — glyphs at their own size |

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
<Toolbar.Root floating surface='glass'>…</Toolbar.Root>
```

`solid` (default) is the system's surface. `glass` is the existing trio — `--rdk-color-glass`,
`--rdk-color-glass-border`, `--rdk-color-glass-highlight` — over `backdrop-filter: blur(--rdk-blur-surface)`,
which is 8px.

Glass says **"this is above what you were reading"**. It stops being true when nothing is underneath.

| Applies | Why | Does not apply | Why |
| --- | --- | --- | --- |
| `Toolbar` floating | sits over a scrolling list, and the blur is the message | `Tooltip` | already solid-dark for contrast; glass makes it unreadable on a light page |
| `Popover`, `Menu.Popover` | overlays with content behind | `Toast` | must stay legible over any page, including a busy one |
| `Sheet` | the dialog's sibling | `Combobox` / `Select` listbox | a list you scroll; the blur is noise behind text |
| `FloatingPanel` | floating by definition | `Card`, `Tile` | nothing is underneath them |
| `Dialog` | already has an internal variant; the prop makes it official | `Table` sticky header | rows scroll under it — that is transparency, not glass |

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

Both are *modes*, not families: a shape and a surface applied to a component that already exists. One prop
each, one attribute on the DOM, one rule written down — the alternative is a `PillToolbar`, a `GlassPopover`
and a third of each in a year.
