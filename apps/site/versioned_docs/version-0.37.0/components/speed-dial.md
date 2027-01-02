---
title: SpeedDial
---

# SpeedDial

A floating button that opens a short stack of actions above itself.

<Canvas name="Playground" family="speed-dial" />
<!-- controls: Playground -->

## Composition, not a family

Three pieces, none of them new:

- the trigger is `ActionButton position=…` — the same floating button, the same corner and offset;
- the stack is `Menu` — the same rows, the same keyboard model, the same disabled rows;
- `SpeedDial` owns the open state, the placement and the `aria-expanded` / `aria-controls` wiring. It
  re-implements neither of the other two.

```tsx
<SpeedDial
  label='Item actions'
  actions={[
    { id: 'edit', label: 'Edit', icon: <IconEdit />, onAction: edit },
    { id: 'delete', label: 'Delete', icon: <IconTrash />, onAction: remove },
  ]}
/>
```

## The rows are labelled

A speed dial of four unlabelled icons is a guessing game. Every row is icon + text, and the text is also the
item's `textValue`, so the accessible name and the visible label are the same string.

## Keyboard and focus

| Key               | What happens                                                                 |
| ----------------- | ---------------------------------------------------------------------------- |
| `Enter` / `Space` | opens the stack, focus on the first row                                      |
| `↓` `↑`           | moves between rows                                                           |
| `Esc`             | closes and returns focus to the trigger                                      |
| `Tab`             | leaves the stack — the dial is **not modal** and does not hold the tab order |

The popover is non-modal (`isNonModal`): the page behind it still scrolls and still takes focus. There is no
underlay and no dialog role, because a speed dial is a menu, not a sheet.

## Direction

The stack opens away from the corner, aligned to the trigger's inline end:

| `position`                   | opens     |
| ---------------------------- | --------- |
| `bottom-end`, `bottom-start` | upwards   |
| `top-end`, `top-start`       | downwards |

React Aria flips the axis when there is no room for the panel, so a short viewport gets the direction that
fits rather than one clipped at the edge.

<Canvas name="TopStart" family="speed-dial" />

## Motion

One transition, on the panel: the popover's own enter animation, from the shared motion tokens
(`--rdk-motion-duration`, `--rdk-motion-ease`). The rows do not stagger — a page that already moves does not
need four more things moving on it. Under `prefers-reduced-motion: reduce` the stack renders open, in place,
with no movement at all.

## The rule: four actions

At most four. Beyond that it is a menu, and a menu with a button on top of it is a menu with extra steps. The
component warns in development rather than dropping the fifth action silently.

## What it covers

Same clearance story as the FAB: the button publishes `--rdk-fab-clearance`, and a scroll container pads
itself with it. One dial per page — a FAB that meets another FAB is a design bug.
