---
title: Beam
---

# Beam

The edge of a node diagram: the line, and a light that travels it. Lives in
`@patricktabar/redrick-react-charts`, beside `ActivityRing`, because both are figures drawn as strokes rather
than chart-library geometry.

<Canvas name="Diagram" family="beam" />
<!-- controls: Diagram -->

## What it owns, and what it does not

`Beam` takes a `d` — an SVG path string — and draws two strokes on it: a line, and a light that slides along
the same geometry. Straight, curved and orthogonal edges are the same primitive, because the only input is
the path. Which two ports connect, how the elbow is routed and when the path is recomputed are the engine's
business; `CanvasNode` keeps the same boundary for the node surface.

```tsx
<div style={{ position: 'relative', inlineSize: 640, blockSize: 420 }}>
  <Beam d='M220 60 C 320 60, 320 190, 420 190' />
  {/* the consumer's nodes, placed in the same coordinate space */}
</div>
```

The stage is the coordinate space: `.rdk-beam` is absolutely positioned and fills its parent, and the path
draws outside it (`overflow: visible`). In React Flow that parent is the edge layer.

## The light

A `stroke-dasharray` of one short dash on a `pathLength="100"` path, with `stroke-dashoffset` animated from
`0` to `-100`: the dash is the light, the offset is the travel, and the loop is seamless because the offset
travels exactly one dash period. Normalising the path to 100 units is what makes a short edge and a long one
read at the same speed — in real units the dash would be a different fraction of every edge.

The dash has round caps and a `drop-shadow` in its own colour, which is what turns a moving dash into a beam
with a glow around it.

| Variable              | Default                     | What it does                                  |
| --------------------- | --------------------------- | --------------------------------------------- |
| `--rdk-beam-color`    | `--rdk-color-accent-9`      | the light's ink; the accent follows the theme |
| `--rdk-beam-duration` | `--rdk-motion-loop-ambient` | one pass, in seconds                          |

Both are also props (`color`, `duration`), which set the same variables, so a token override in CSS and a
prop cannot disagree about what they mean.

The line itself is `--rdk-color-border-default`: an edge is structure, not data, and it must stay visible
under the light in both schemes.

## Reduced motion

Under `prefers-reduced-motion: reduce` the animation stops and the light parks mid-edge at a fixed offset.
It does not disappear: a still diagram still has to say which way the flow goes, and a light that vanished
would read as an edge with nothing on it.

## Accessibility

The drawing is decorative (`aria-hidden`) — an edge carries no text of its own, and the nodes it connects
say what it means. If an edge needs to be announced, name it in the surrounding figure or list.

## Not yet

- **Arrowheads.** Direction is carried by motion alone; a marker would be the next step for print and
  reduced-motion readers who want it stated.
- **Edge labels.** A caption on the path is the consumer's overlay.
- **Pause on hover or focus.** An infinite loop is the design; a control that stops one edge is a board-level
  decision, not a primitive's.
