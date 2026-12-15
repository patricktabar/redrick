---
'@patricktabar/redrick-react-charts': minor
---

A `Beam` edge: the light that travels a path.

`Beam` + `BeamProps`, exported from `@patricktabar/redrick-react-charts`. It takes an SVG `d` and draws the
line plus a light that slides along the same geometry, so a straight, curved or orthogonal edge is the same
primitive and the light can never drift beside the edge.

The light is a `stroke-dasharray` dash on a `pathLength="100"` path with an animated `stroke-dashoffset`:
one short dash travels exactly one period per loop, and normalising to path units keeps a short edge and a
long edge at the same speed. `--rdk-beam-color` defaults to `--rdk-color-accent-9` and `--rdk-beam-duration`
to `--rdk-motion-loop-ambient`; `color` and `duration` set the same variables.

`prefers-reduced-motion` parks the light mid-edge instead of removing it. Five unit tests, and both schemes
verified by screenshot on the `Charts/Beam` story.
