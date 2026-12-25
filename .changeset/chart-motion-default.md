---
'@patricktabar/redrick-react-charts': minor
---

Charts no longer animate their series unless asked.

Recharts draws every series in by default: the line's `stroke-dasharray` starts at zero and grows, a
bar rises from the baseline, an area wipes open. Three problems, none of them obvious from reading the
wrapper:

- **The plot is unreadable while it draws.** A screenshot taken two seconds after mount can catch two
  dots at the left edge of a line chart and nothing else, which is a shape that reads as "no data".
- **`prefers-reduced-motion` does not reach it.** The animation is inline JS on the SVG, not a CSS
  transition, so the media query in `charts.css` that turns off the beam and the tooltip rotation has
  no effect on it.
- **It makes every visual baseline a race.** Two captures of the same chart differ by whatever frame
  they landed on.

`LineChart`, `BarChart` and `AreaChart` take `animate` (default `false`). A consumer that wants the
draw-in passes `animate` and gets exactly the previous behaviour. Nothing else about the components
changes — same markup, same tokens, same table fallback.

Calling it out as consumer-visible: a dashboard that relied on the draw-in will stop animating on
upgrade, and that is the point of the change rather than a side effect.
