---
title: ActionOverlay
---

# ActionOverlay

A wrapper that lays an action slot over its child on hover and when focus is inside it, and keeps it
visible on touch screens. For an image, an `Avatar`, a `Tile`, a `Card` or an `Attachment`, the actions
appear where the pointer already is without giving the card a permanent toolbar.

<Canvas name="Playground" family="action-overlay" />

## Purpose

`ActionOverlay` does not own the actions; it owns when they are available. The usual actions are
`Button` or `ActionButton` controls — edit, delete, more — inside `ActionOverlay.Actions`, which is a
React Aria `Toolbar` so arrow keys and a single tab stop come from the library.

It is a wrapper, not a new card or tile: the wrapped child stays exactly what it was, including its own
link, menu or button. The overlay layer takes no pointer events outside its controls, so a card's
stretched anchor or a tile's link remains clickable underneath.

## Anatomy

| Part                    | RAC export | Job                                                                               |
| ----------------------- | ---------- | --------------------------------------------------------------------------------- |
| `ActionOverlay.Root`    | —          | positions the layer, clips the child to the chosen shape, and owns the focus stop |
| `ActionOverlay.Actions` | `Toolbar`  | the action slot: a labelled toolbar of buttons over the child                     |

`<ActionOverlay>` is the same part as `<ActionOverlay.Root>`; use whichever reads better.

## Usage

```tsx
import { ActionOverlay } from '@patricktabar/redrick-react/action-overlay';
import { ActionButton } from '@patricktabar/redrick-react/action-button';
import { IconEdit, IconMore, IconTrash } from '@patricktabar/redrick-react/icons';

<ActionOverlay.Root>
  <img
    src='/cover.jpg'
    alt='Release cover'
  />
  <ActionOverlay.Actions label='Cover actions'>
    <ActionButton
      label='Edit cover'
      icon={<IconEdit />}
      emphasis='outline'
    />
    <ActionButton
      label='Delete cover'
      icon={<IconTrash />}
      emphasis='outline'
      tone='danger'
    />
    <ActionButton
      label='More cover actions'
      icon={<IconMore />}
      emphasis='outline'
    />
  </ActionOverlay.Actions>
</ActionOverlay.Root>;
```

<Canvas name="Targets" family="action-overlay" />

## Reveal rules

| State                             | Result                             |
| --------------------------------- | ---------------------------------- |
| pointer over the wrapper          | actions fade in and become visible |
| focus anywhere inside the wrapper | actions fade in and become visible |
| focus on the wrapper itself       | actions fade in and become visible |
| coarse pointer (touch)            | actions are always visible         |
| reduced motion                    | no fade; visibility still switches |

The hidden layer is `visibility: hidden` as well as `opacity: 0`. That matters for the keyboard:
opacity alone would leave invisible buttons in the tab order. `visibility: hidden` removes the actions
from the tab order until the wrapper is hovered or focus is inside it, and then they can be reached in
the normal order.

`Root` is a tab stop by default so an overlay over a plain image or an `Avatar` is reachable without a
pointer: Tab lands on the wrapper, the actions appear, and the next Tab enters the toolbar. When the
wrapped child is already a focusable control (a linked `Tile`, a linked `Card`, a button row), pass
`focusable={false}`: focusing the child still reveals the actions through `:focus-within`, and the
wrapper does not add a redundant stop.

**The overlay is never the only path to an action.** Hover-only actions are an accessibility trap: a
keyboard-only or screen-reader user cannot find them, and a touch user cannot hover. Keep the same
operation in the child's own surface (a row action, a card footer button, a menu). The overlay is a
shortcut for pointer users, not the only route.

## Shape and transparency

| Prop          | Values                                | Effect                                                                                                           |
| ------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `shape`       | `rounded` (default), `pill`, `square` | clips the child and the action layer to the surface radius, a full pill for circular media/avatars, or no radius |
| `transparent` | boolean, default `false`              | drops the scrim behind the actions, leaving only the controls over the child                                     |
| `focusable`   | boolean, default `true`               | whether the wrapper itself is a tab stop                                                                         |

The default backdrop is `--rdk-color-overlay`, so controls stay readable over bright images. Pass
`transparent` when the controls carry their own solid or outline treatment and the media should not be
dimmed.

<Canvas name="Shapes" family="action-overlay" />
<Canvas name="Transparent" family="action-overlay" />

## Targets

The wrapper works over any block:

- **Media** — an `<img>` or `<video>` becomes the child; `shape='rounded'` or `pill` clips it.
- **Avatar** — use `shape='pill'` around a circular avatar, and small `ActionButton`s in the slot.
- **Tile** — pass `focusable={false}` when the tile has `href`; the tile's link stays the primary action.
- **Card** — use `shape='rounded'`; keep the card footer's own action as the second path. The root is
  `inline-grid`, so give it `style={{ width: '100%' }}` (or a width class) inside a grid cell.
- **Attachment** — wrap the chip; with `shape='rounded'` the overlay follows the chip's corners.

The root hugs its child (`inline-grid`), so a small avatar or a fixed-width attachment does not get a
full-width overlay stretched around it.

## Tokens

| Variable                       | Default                    | Job                                  |
| ------------------------------ | -------------------------- | ------------------------------------ |
| `--rdk-action-overlay-radius`  | follows `shape`            | clip radius of the wrapper and layer |
| `--rdk-action-overlay-bg`      | `var(--rdk-color-overlay)` | scrim behind the action controls     |
| `--rdk-action-overlay-padding` | `var(--rdk-space-150)`     | inset of the actions from the edges  |

The layer stacks on `--rdk-z-index-raised` and fades with `--rdk-motion-duration` / `--rdk-motion-ease`.

## Accessibility

- `ActionOverlay.Actions` is a React Aria `Toolbar`, named by `label` (default "Actions"); arrow keys
  move between its buttons and it takes one place in the tab order.
- Hidden actions are removed from the tab order with `visibility: hidden`; they become tabbable as soon
  as the wrapper is hovered or focus is inside it, including on a coarse pointer where they are always
  visible.
- The wrapper carries `data-rdk-focus="container"` and draws its own focus ring from
  `--rdk-color-focus-ring`; pass `focusable={false}` and put a focusable control inside when the
  wrapper would otherwise be a redundant stop.
- The overlay does not intercept pointer events outside its controls: the child's link, button or menu
  stays operable underneath, which is also the "not the only path" requirement.
