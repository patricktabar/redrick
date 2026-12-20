---
title: ActionButton
---

# ActionButton

Icon-only actions for dense places: a table row, a card corner, a toolbar.

<Canvas name="Playground" family="action-button" />
<!-- controls: Playground -->

## It is a Button

Not a new interactive primitive: a `Button` with a square body and no visible label. Everything the `Button`
does — press states, focus ring, disabled, tone — still applies.

`label` is **required**, because the icon is a picture and the name is the control. A row of icons with no
labels is a row of unnamed buttons to a screen reader.

## Floating

`position` turns the same button into a floating action button. It is not a second component: the element, the
square body, the hit area and the press behaviour are the ones above — the mode adds `position: fixed`, an
inset, and a stacking index.

| Prop       | Values                                                  | Effect                                                                                 |
| ---------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `position` | `bottom-end`, `bottom-start`, `top-end`, `top-start`    | the viewport corner. Logical, so `bottom-end` is the bottom-left one in an Arabic page |
| `offset`   | `0`, `100`, `200`, `300`, `400` (default), `600`, `800` | distance from the corner, in spacing-scale steps                                       |

Two details that are the point of it:

- **The safe-area inset is added, not assumed.** `inset-block-end: calc(var(--rdk-fab-offset) + env(safe-area-inset-bottom))`.
  A FAB on iOS is a FAB under the home bar.
- **It does not scroll away.** Staying is the convention and the reason the control exists; hiding on
  scroll-down breaks muscle memory in both directions.

The floating mode sits on `--rdk-z-index-overlay` (1100): above the page, below a popover, a tooltip or a toast.

<Canvas name="Floating" family="action-button" />

### What it covers

A fixed button over a list hides the last row's trailing control. The button publishes
`--rdk-fab-clearance` — the offset on both sides, the button itself, and the safe-area inset — so a scroll
container can pad itself with it:

```css
.inbox {
  padding-block-end: var(--rdk-fab-clearance);
}
```

A custom property inherits downwards only, so declare it on the wrapper that holds both the list and the
button, or use the same `--rdk-space-*` steps the component uses. Only documentation makes people do it.

**One at a time.** A FAB that meets another FAB is a design bug: the second one means the page has two primary
actions, and it does not.

## Extended

`extended` renders the label that was always required, next to the icon, as a pill. Below 640px the pill
collapses back to the square — the name stays in `aria-label`, so nothing is lost to a screen reader, and a
pill with four characters in it is a circle that lies about its width.

```tsx
<ActionButton
  extended
  emphasis='solid'
  label='New message'
  icon={<IconEdit />}
/>
```

<Canvas name="Extended" family="action-button" />

## Group

`ActionButtonGroup` joins them into one object: shared border, one hairline between neighbours, radius only
at the ends (`shape='pill'` for the fully round staging).

| Prop           | Effect                                                       |
| -------------- | ------------------------------------------------------------ |
| `label`        | names the group; worth setting when the icons are unlabelled |
| `shape='pill'` | rounds the outer ends only, the seam stays square            |

## Not yet

- **Dropdown in the group.** A menu trigger as one of the segments is a `SplitButton`, not this.
- **A FAB that opens a menu.** That is `SpeedDial` — this button plus `Menu`, and nothing re-implemented.
