---
'@patricktabar/redrick-react': minor
---

A floating ActionButton, and a SpeedDial that is that button plus a menu.

`ActionButton` gains three props and stays the button it was. `position` pins it to a logical corner — `bottom-end`, `bottom-start`, `top-end`, `top-start` — with `position: fixed`, `offset` from the spacing scale, and `env(safe-area-inset-*)` added on top, because a FAB on iOS is a FAB under the home bar. `extended` shows the label it always required as a pill, collapsing back to the square below 640px. Omit all three and nothing changes: the plain button renders the same element, with the same attributes and the same computed `position` it had before — the floating rules are gated on an attribute the default never sets.

The button publishes `--rdk-fab-clearance` (offset, button, offset) so a scroll container can pad itself clear of it. One FAB per page; the docs say so.

`SpeedDial` is composition, not a family: `ActionButton position=…` as the trigger, `Menu` for the stack, and a wrapper that owns the open state and the placement. It opens upwards from a bottom corner and downwards from a top one, aligned to the trigger's inline end, and React Aria flips the axis when there is no room. Enter/Space open, arrows move, Escape closes and returns focus to the trigger. The popover is non-modal — the page behind it keeps scrolling and keeps its tab order. Every row is icon + text, the four-action limit warns in development, and the panel's single enter animation comes from the shared motion tokens and is removed under `prefers-reduced-motion`.

Unit tests for both families, and a browser run that measures the plain button's computed geometry against the pre-change build, the corner offsets, the extended label, and the open direction.
