---
title: FloatingPanel
---

# FloatingPanel

A panel that floats over the page and can be moved out of the way.

<Canvas name="Playground" family="floating-panel" />
<!-- controls: Playground -->

## Dragging is not the only way

The header is the handle, and it also takes focus: the arrow keys move the panel by 16px (`keyboardStep`),
and the movement is clamped to the viewport so the title can never leave the screen. A window that can only
be moved with a pointer is a window a third of the users cannot move.

## A dialog that does not block

`role="dialog"` **without** `aria-modal`: the panel sits over the page, it does not seal it. Focus is not
trapped, there is no scrim, and the page behind keeps working — which is the point of a floating panel
compared to a `Dialog` or a `Sheet`.

## Surfaces

`surface='glass'` frosts the panel for the case it was built for: hovering over content that is still being
read. Over a form or an empty page, `solid` is the honest choice — glass with nothing behind it is just a
translucent rectangle.

## Not yet

- **Resize.** The panel has a max height and a width; no drag handle on the edges.
- **Remembered position.** It opens at `defaultPosition` every time; persistence is the app's.
