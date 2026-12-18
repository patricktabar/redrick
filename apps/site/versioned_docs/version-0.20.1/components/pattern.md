---
title: Pattern
---

# Pattern

A tiled background for empty states, hero bands and drop zones.

<Canvas name="Playground" family="pattern" />
<!-- controls: Playground -->

## Gradients, not images

Every variant is CSS gradients on `--rdk-pattern-ink`, so there is no asset to ship, no request, and the
texture follows the scheme instead of staying a light-grey PNG on a dark page.

| Variant | Suggests |
| --- | --- |
| `grid` | a canvas, a layout |
| `dots` | a board, a calendar |
| `checkers` | transparency, a canvas edge |
| `stripes` | a secondary band |
| `noise` | paper, depth without a picture |

`size` is the tile in pixels — one number for all five, so a set reads as one system. `intensity` is
`subtle` behind text and `strong` for a band with no text on it.

## Rules

- **Always decoration.** The component is `aria-hidden`; if the pattern carries meaning, it is a chart or an
  illustration instead.
- **Behind, never instead.** `position: absolute; inset: 0` — the parent provides the box and the radius.
- **One ink.** Override `--rdk-pattern-ink` for a tinted band rather than passing colours around.
