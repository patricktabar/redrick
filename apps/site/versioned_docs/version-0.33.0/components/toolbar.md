---
title: Toolbar
---

# Toolbar

## Toolbar

## Purpose

A container that groups related controls and gives them one arrow-key navigation loop. It is a landmark for a control strip, not a layout primitive: spacing and grouping only.

## Anatomy

| Part                | RAC export | Responsibility                       |
| ------------------- | ---------- | ------------------------------------ |
| `Toolbar.Root`      | `Toolbar`  | one tab stop, arrow keys move inside |
| `Toolbar.Group`     | `Group`    | logical cluster of controls          |
| `Toolbar.Separator` | `—`        | vertical divider between clusters    |

## Usage

```tsx

<Toolbar.Root aria-label='Editor'>
  <Toolbar.Group>
    <Button emphasis='ghost'>Undo</Button>
    <Button emphasis='ghost'>Redo</Button>
  </Toolbar.Group>
  <Toolbar.Separator />
  <Button emphasis='ghost'>Share</Button>
</Toolbar.Root>;
```

<Canvas name="Playground" family="toolbar" />

## Vertical

<Canvas name="Vertical" family="toolbar" />

## Tokens

| Variable                   | Default                  |
| -------------------------- | ------------------------ |
| `--rdk-toolbar__group`     | gap between controls     |
| `--rdk-toolbar__separator` | divider width and margin |

## Accessibility

- Role is `toolbar`; give it an `aria-label` unless a visible heading names it.
- It is a single tab stop — Tab moves out of the toolbar, arrows move inside it.
- Separators are `role=separator` with `aria-orientation=vertical`.

## Composition recipes

**Text editor strip**

```tsx
<Toolbar.Root aria-label='Editor'>…</Toolbar.Root>
```

**Table bulk actions**

```tsx
<Toolbar.Root aria-label='Bulk actions'>
  <Button emphasis='ghost'>Archive</Button>
  <Button tone='danger'>Delete</Button>
</Toolbar.Root>
```

**Chart controls**

```tsx
<Toolbar.Root aria-label='Chart range'>
  <ToggleButtonGroup
    selectionMode='single'
    aria-label='Range'
  >
    …
  </ToggleButtonGroup>
</Toolbar.Root>
```

## Do / Don't

| Do                                | Don't                                   |
| --------------------------------- | --------------------------------------- |
| Group related controls            | Put 15 unrelated buttons in one toolbar |
| Name every toolbar                | Rely on visual position                 |
| Use it for actions on a selection | Use it as page navigation               |

## Related

Components/Button · Components/ToggleButton · Components/Menu

## Floating, which is the ActionBar

```tsx
<Toolbar.Root floating aria-label='Selection actions'>…</Toolbar.Root>
```

`floating` is a **mode**, not a family: the same toolbar, detached from the page, on an overlay shadow at the
bottom of the viewport, with a 200 ms rise.

Its corner comes from the radius ladder: **`radius-lg` by default**, the same as a card or a popover, and
`shape='pill'` when the bar holds two or three short actions.

`surface='glass'` frosts the bar when it floats over content that scrolls — the page shows through as motion
and colour, never as readable text. Without `backdrop-filter` the component falls back to a solid surface. It is mounted when a selection exists — the bar is an
answer to an action the reader just took, and it disappears when the selection does.

Everything inside is unchanged: groups, separators, buttons, roving tab stops. `aria-label` is required because
a floating bar has no visible title to name it.
