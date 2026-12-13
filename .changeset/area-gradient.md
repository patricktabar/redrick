---
'@patricktabar/redrick-react-charts': minor
---

`AreaChart` fills each series with a vertical gradient instead of a flat wash: the series colour at 32% on
the line, 2% at the baseline. A flat 18% fill reads as a coloured block; the gradient reads as volume.

Each chart gets its own gradient ids (`useId`, stripped of the colons React inserts), so two charts on one
page no longer share `url(#rdk-area-0)` — the second would have painted the first's colours.
