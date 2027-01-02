---
title: Pattern
---

# Pattern

A tiled background for empty states, hero bands and drop zones.

<Canvas name="Playground" family="pattern" />
<!-- controls: Playground -->

## Gradients and masks

`grid`, `dots` and `checkers` are CSS gradients; the other fifteen are SVG masks filled with the same
`--rdk-pattern-ink` — the shapes are the reference patterns' own geometry, and the grain is fractal noise.
Either way there is no asset to request and the texture follows the scheme instead of staying a light-grey
PNG on a dark page.

| Variant | Suggests |
| --- | --- |
| `grid` | a canvas, a layout |
| `dots` | a board, a calendar |
| `polka-dots` | a sheet of stickers, a playful band |
| `checkers` | transparency, a canvas edge |
| `tiny-checkers` | a pixel grid, a craft mat |
| `stripes` | a secondary band |
| `noise` | film grain, a printed surface |
| `texture` | paper, a fine weave |
| `graph-paper` | a notebook page, a plan |
| `diagonal-lines` | a hatch, a disabled zone |
| `diagonal-stripes` | hazard tape, a strong band |
| `squares` | nested frames, a blueprint |
| `plus` | a register, a medical sheet |
| `hideout` | a cross-stitch, a fence |
| `hexagons` | a honeycomb, a lattice |
| `rain` | weather, a downpour |
| `bank-note` | a certificate, an engraving |
| `eyes` | a shield, a watchful band |

`size` is the tile in pixels — one number for all of them, so a set reads as one system; at 16 the tile is
the pattern's own pixels (28×49 for hexagons, 100×20 for bank notes). `intensity` is `subtle` behind text and
`strong` for a band with no text on it.

## Grain, and grainy gradients

`noise` is fractal noise (`feTurbulence`, stitched so the tile has no seam) turned into a mask: the grain is
`--rdk-pattern-ink`, not a grey bitmap. On its own it is a printed-paper grain; over a gradient it is a
grainy gradient — the band carries the gradient, the grain sits on top with a blend mode and an ink of white
or black:

```tsx
<div
  style={{
    position: 'relative',
    isolation: 'isolate',
    background: 'linear-gradient(120deg, var(--rdk-color-accent-9), var(--rdk-color-accent-5))',
  }}
>
  <Pattern
    variant='noise'
    intensity='strong'
    style={{ '--rdk-pattern-ink': '#fff', mixBlendMode: 'overlay' } as CSSProperties}
  />
</div>
```

`mix-blend-mode: overlay` (or `soft-light`) lets the grain lighten and darken the gradient instead of sitting
on it as a flat layer; `isolation: isolate` keeps the blend inside the band. A dark ink on a light gradient
reads as film grain, a white ink on a saturated one as foil.

<Canvas name="GrainOnGradient" family="pattern" />

## Rules

- **Always decoration.** The component is `aria-hidden`; if the pattern carries meaning, it is a chart or an
  illustration instead.
- **Behind, never instead.** `position: absolute; inset: 0` — the parent provides the box and the radius.
- **One ink.** Override `--rdk-pattern-ink` for a tinted band rather than passing colours around.
