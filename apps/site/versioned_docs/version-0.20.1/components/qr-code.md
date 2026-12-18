---
title: QRCode
---

# QRCode

A code that scans, in vector.

<Canvas name="Playground" family="qr-code" />
<!-- controls: Playground -->

## Dark on light, in both schemes

A QR code inverted for dark mode is a code half the scanners refuse. The component paints its own white plate
and near-black modules and does not inherit either from the page.

`shapeRendering: crispEdges` keeps the modules square at any zoom; the SVG scales, so the same component is
right at 96px on a screen and at 40mm on a label.

## Sizes and levels

| Prop | Meaning |
| --- | --- |
| `size` | CSS pixels. Below 128 a code rarely scans from a screen. |
| `level` | `L` 7%, `M` 15%, `Q` 25%, `H` 30% recovery — raise it for print, lower it for density |
| `margin` | quiet zone in modules; 4 is the specification and not optional |

## Accessibility

`role="img"` with a label that says what the code is **for**: "Scan to open Apollo · production", not "QR code".
A screen reader user cannot scan it, so the label has to carry the payload's purpose.
