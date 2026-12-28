---
title: Composition patterns
---

# Composition patterns

Rules that hold across components, written so they can be applied to a screen this system has not
built yet. Each one exists because the opposite produced a defect we found in review.

## Sides of a row

Icons left, actions right. Applies to menu items, fields with a leading icon, list rows, tags with a
leading status icon. The left column is scanned first; if it moves, every row has to be re-read.

## Destructive actions

Three signals, not one: the danger tone, a separation from safe actions, and the last position in the
group. A red item sitting between two safe ones is a misclick waiting to happen.

## Selection indicators

Checkbox for independent toggles, radio for one-of-many, always at the trailing edge so the label
column stays aligned across states. Never encode selection with colour alone.

## Surfaces and elevation

Four background roles (`canvas`, `surface`, `raised`, `sunken`) resolved per scheme. Overlays sit on
`raised`. A tinted fill (tag, banner, chip) needs the `on-subtle` ink and the `quiet` border, not the
canvas ink and border, or it reads as near-black text in a pale box.

## Glass and scrims

`data-rdk-surface='glass'` for dialogs and sheets, `glass-thin` for menus and popovers, and never for
content that must stay perfectly legible at small sizes. Scrims: `flat` for dense app screens, `blend`
when the surface needs a light direction, `glass` when the page behind is part of the composition.

## Density

Space scales, type does not. A compact interface that also shrinks type trades density for
readability, and the second is not recoverable by the user.

## Type

Serif on `display-*` and `headline-*`; sans for body, controls, titles inside panels and metrics; mono
for identifiers, code and shortcuts. A dialog title is sans because it announces a task.

## Booleans that hide things

A control that is present by default takes a **hide** flag, not a switch: `hideCloseButton`, not
`closeButton={false}`. The default lives in the component, the exception lives in the call site, and a
prop that has to be passed `false` to get the normal result reads as if the normal result were off.
