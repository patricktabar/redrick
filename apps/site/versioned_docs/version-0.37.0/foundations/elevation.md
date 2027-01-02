---
title: Elevation & Motion
---

# Elevation & Motion

Three elevation levels, five durations and three easings. Motion is a state change you can hear coming, never decoration; every animated property is disabled under `prefers-reduced-motion`.

## Elevation

| Token | Definition | Use |
| --- | --- | --- |
| `--rdk-elevation-surface` | `var(--rdk-shadow-surface)` | raised cards |
| `--rdk-elevation-overlay` | `var(--rdk-shadow-overlay)` | popovers, dialogs, toasts |
| `--rdk-elevation-inset-ring` | `var(--rdk-shadow-inset-ring)` | inner ring on inputs |
| `--rdk-elevation-ring-cue-width` | `3px` | the clearance the cue ring needs — equals its own width |
| `--rdk-elevation-ring-cue` | `0 0 0 var(--rdk-elevation-ring-cue-width) color-mix(in oklch, var(--rdk-color-accent-9) 14%, transparent)` + 14% accent-9 | the "current" state, outside the box |
| `--rdk-elevation-ring-cue-soft` | same, 7% accent-9 | an already-bordered element that only needs "active" |

## Background levels

A level is carried by a background role, not by a shadow — shadows read as nothing on a dark scheme and
as nothing at 200% zoom. Five roles, on four finely spaced steps of the family's ramp (ADR
`docs/decisions/0011-five-surface-roles.md`):

| Role | Light | Dark | What it is | Who uses it |
| --- | --- | --- | --- | --- |
| `bg-raised` | step 1 | step 4 | overlays, and a card inside a card | dialog, sheet, popover, menu, toast |
| `bg-surface` | step 2 | step 3 | cards, tables, toolbars | most families |
| `bg-canvas` | step 3 | step 2 | the page | the page |
| `bg-sunken` | step 4 | step 1 | wells: table headers, code blocks | table, code-block |
| `bg-field` | step 3 | step 4 | the fill of a single-line control | the field families |

<Canvas name="Ladder" family="elevation" />

**Rules.** Pick the role by what the container *is*, never by how far it should look from the page. Three
nested levels is the ceiling — page → card → raised; a fourth is a layout problem. Never compensate with a
shadow. Hover and active step one further (`bg-hover`, `bg-active`) without changing role.

<Canvas name="Nested" family="elevation" />

## Duration

| Token | Value | Use |
| --- | --- | --- |
| `--rdk-duration-instant` | 0s | state swaps that must not read as animation |
| `--rdk-duration-fast` | 0.12s | hover, focus |
| `--rdk-duration-base` | 0.18s | default transition |
| `--rdk-duration-slow` | 0.26s | entering overlays |
| `--rdk-duration-slower` | 0.4s | entering overlays |

## Easing

| Token | Value |
| --- | --- |
| `--rdk-easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--rdk-easing-enter` | `cubic-bezier(0, 0, 0.2, 1)` |
| `--rdk-easing-exit` | `cubic-bezier(0.4, 0, 1, 1)` |

## Glass

| Token | Value |
| --- | --- |
| `--rdk-glass-blur` | `var(--rdk-blur-surface)` |
| `--rdk-blur-surface` | `var(--rdk-blur-md)` |

## Sheen

Above the page, a surface is never a flat fill: it carries a very gentle vertical sheen — the top one
ramp step away from its body, fading out by 65%. It is applied with one attribute, so a button, a
field, a dialog, a menu and a toast share the same material:

```css
/* what the attribute does */
background-image: linear-gradient(
  180deg,
  color-mix(in oklab, var(--rdk-color-fg-default) 5%, transparent) 0%,
  transparent 65%
);
```

The tint comes from the ink, not from white: in the light scheme it darkens the top, in the dark
scheme it lightens it, which is why one rule serves both without a second token. `data-rdk-sheen`
is the regular strength; `data-rdk-sheen="strong"` (8% to 70%) is for large surfaces where 5% is
imperceptible.

Two strengths, because an accent fill is not a neutral one:

| Recipe | Attribute | Tint | Where |
| --- | --- | --- | --- |
| neutral | `data-rdk-sheen` | ink 5% → 65% | fields, panels, dialogs, menus, neutral buttons |
| accent | `data-rdk-sheen="accent"` | ink 14% → 75% | solid buttons in accent, danger, success and warning tones |

Measured on the top and bottom row inside the surface, as a share of full luminance range: the
neutral recipe moves **4.2%**, the accent recipe **5.8% on a light accent fill and 3.5% on a dark
one**. The accent number is larger on purpose — 5% of ink on a mid-luminance accent measured 2.0%,
which is where the sheen disappeared.

Charts use the same idea as a fill gradient rather than a surface sheen: a bar is filled from a step
of its own colour that is **16% lighter at the top** down to the series colour at the baseline. The
gradient is part of the fill, so the legend and the data table still describe one colour per series.

Rules:

- Filled surfaces only. A ghost button or an outline field has a transparent body and would show the
  gradient as a shape of its own.
- Glass surfaces do not take the sheen: they already carry a highlight line and a blur.
- A saturated fill takes the accent recipe; the neutral one is invisible on it. A neutral-filled
  button keeps the neutral recipe.
- If you can name where the gradient starts and ends, it is too strong. It should read as light.

## Rules

- Animate `opacity`, `translate`, `scale` and `inline-size` — not `all`. `transition: all` is a bug report waiting to happen.
- Enter faster than you exit, and never longer than `--rdk-duration-slow` for a UI transition.
- A modal that animates for 400ms feels broken on the second open.

## The edge of a floating surface

A surface that floats already carries a shadow; its border only has to close the outline, not draw a box.
So floating surfaces — popover, menu, select, combobox, date picker, dialog — use
`--rdk-color-border-overlay` (`neutral.6`), two ramp steps lighter than the `border-default` (`neutral.8`)
that fields use. Measured on the light canvas: the field edge reads 3.68:1, the floating edge 1.79:1 — still
visible, no longer an outline drawn in ink.

The edge lives on the surface (`.rdk-popover`), not on the panel inside it: one border, drawn once, so a
menu and a popover close the same way instead of one having a hairline and the other only a shadow.
