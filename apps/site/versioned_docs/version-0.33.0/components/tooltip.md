---
title: Tooltip
---

# Tooltip

## Tooltip

## Purpose

A short label that appears on hover or focus for controls whose meaning is carried by an icon. It is not a substitute for a visible label, and it never holds interactive content.

## Anatomy

| Part              | RAC export       | Responsibility                                               |
| ----------------- | ---------------- | ------------------------------------------------------------ |
| `Tooltip.Trigger` | `TooltipTrigger` | hover/focus state; **its child must be a React Aria Button** |
| `Tooltip.Root`    | `Tooltip`        | the floating bubble, portalled to `document.body`            |
| `Tooltip.Arrow`   | `OverlayArrow`   | optional caret aligned with the trigger edge                 |

## Usage

```tsx

<Tooltip.Trigger delay={400}>
  <Button aria-label='Copy link'>⧉</Button>
  <Tooltip.Root>Copies the share link</Tooltip.Root>
</Tooltip.Trigger>;
```

<Canvas name="Playground" family="tooltip" />

## The arrow

The arrow reads its rotation from the placement RAC computes.

`arrow` picks the shape and `star` is the default — a single softened ray of the star, fitted to the
reference tail (22 × 9), drawn with curves only: no corner at the base and none where the side meets the
point. The gap follows the shape's drawn height, so the point meets the trigger.

| `arrow`   | Shape                                 | Gap |
| --------- | ------------------------------------- | --- |
| `star`    | one softened ray of the star, default | 9px |
| `rounded` | the rotated square, the quiet caret   | 9px |
| `wedge`   | the small triangular pointer          | 5px |

<Canvas name="CustomArrow" family="tooltip" />

### Hiding it

`<Tooltip.Root hideArrow>` — for a tooltip that annotates a region instead of a single control, where a
caret would point at nothing.

`<Tooltip.Arrow>` still exists to draw your own shape; it replaces the default one and is placed by React Aria.

## Placements

<Canvas name="Placements" family="tooltip" />

## Tokens

| Variable                | Light                | Dark                 |
| ----------------------- | -------------------- | -------------------- |
| `--rdk-tooltip-bg`      | `color.neutral.12`   | `color.neutral.6`    |
| `--rdk-tooltip-fg`      | `color.neutral.1`    | `color.neutral.12`   |
| `--rdk-z-index-tooltip` | above popovers       | above popovers       |

A tooltip stays **dark in both schemes** — it annotates the UI instead of belonging to it — but the tone
moves. Light sits at the darkest step, `#101014` on a `#F5F5F8` page; dark lifts to `#424248` on a
`#0F0F10` canvas, so it separates from the page instead of sinking into it. Both pairs are picked in `build.mjs` per scheme, which
is why they are `--rdk-color-tooltip-*` and not aliases to a ramp step: a ramp inverts, and an inverted
tooltip is a light box in dark mode.

## Accessibility

- Opens on hover and on keyboard focus, and wires `aria-describedby` to the trigger.
- Timing comes from the trigger: `delay` before showing, `closeDelay` before hiding. Use 400–700 ms, not 0.
- A tooltip is not focusable and must never contain a link or button.

## Composition recipes

**Icon-only toolbar button**

```tsx
<Tooltip.Trigger delay={400}>
  <Button aria-label='Bold'>
    <BoldIcon />
  </Button>
  <Tooltip.Root>Bold</Tooltip.Root>
</Tooltip.Trigger>
```

**Explaining a disabled control**

```tsx
<Tooltip.Trigger>
  <Button isDisabled>Archive</Button>
  <Tooltip.Root>Archive is unavailable while syncing</Tooltip.Root>
</Tooltip.Trigger>
```

**Truncated text**

```tsx
<Tooltip.Trigger>
  <span tabIndex={0}>Long project name that truncates…</span>
  <Tooltip.Root>Long project name that truncates in the sidebar</Tooltip.Root>
</Tooltip.Trigger>
```

## Do / Don't

| Do                              | Don't                                                |
| ------------------------------- | ---------------------------------------------------- |
| Keep it to a phrase             | Put paragraphs or forms in a tooltip                 |
| Pair it with an accessible name | Use the tooltip as the only label                    |
| Use it for icon-only controls   | Tooltip on a button that already says the same words |

## Related

Components/Popover · Components/Button · guides/accessibility
