---
title: ActivityRing
---

# ActivityRing

A ring that closes against a goal, or splits into shares. Lives in `@patricktabar/redrick-react-charts`,
because it is a chart primitive and not a UI control.

<Canvas name="Concentric" family="activity-ring" />
<!-- controls: Concentric -->

## Two layouts, two meanings

| `layout` | Shape | Use when |
| --- | --- | --- |
| `concentric` | one ring per segment, nested | each value has **its own goal** — move, exercise, stand |
| `donut` | one ring, arcs summing to 100% | the values are **shares of one whole** — storage, budget |

Mixing them is the common mistake: three rings of storage capacity is not a picture anyone can read.

The first segment in the array takes the **innermost** ring; the last one takes the rim.

## Colour

Default colours come from the categorical palette (`--rdk-chart-1…8`) in reading order; pass `color` to set
one by hand. Everything follows the scheme, so the same ring is legible in light and dark.

## Accessibility

`role="img"` with one composed label: `Daily activity: Move 78%, Exercise 54%, Stand 92%`. The SVG is
`aria-hidden`, so a screen reader gets the numbers and never the geometry.

## Not yet

- **Legend.** The figure has a caption only; a legend with swatches is the caller's.
- **Animation on mount.** The ring appears complete, deliberately — a count-up is a motion the user did not ask for.
