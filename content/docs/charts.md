---
title: Charts
sidebar_position: 4
---

# Charts

Charts are a package of their own — `@patricktabar/redrick-react-charts` — because a chart is not a component
with a different shape, it is a different problem: axes, scales, a legend, a table underneath for the people the
picture does not reach.

Four wrappers cover the plots most products need: **AreaChart**, **BarChart**, **LineChart**, **ScatterChart**.
Two shapes cover the ones a plot does not: **ActivityRing**, for a ring of segments that add up to a whole, and
**Beam**, a thin proportional bar that fits in a table cell.

## Colour is not a prop

A chart cannot choose its own colours. It reads `--rdk-chart-1` … `--rdk-chart-8`, in reading order, and a ninth
series restarts the cycle — never slice a category into a colour a reader has already learned.

```ts
import { seriesColor, sequentialColor, sequentialStep, CHART_CHROME } from '@patricktabar/redrick-react-charts';

seriesColor(0)        // var(--rdk-chart-1)
sequentialColor(3)    // var(--rdk-chart-sequential-3) — an ordered ramp, not a category
sequentialStep(2, 5)  // where a position in an ordered list belongs on that ramp
CHART_CHROME.grid     // the grid, the axis and the label, as tokens, so a theme reaches them too
```

Which means a theme change reaches the charts without the chart knowing: the same `<BarChart>` is ink on paper in
`redrick-light` and gold on charcoal in another theme, and no chart code moved.

## The frame is part of the chart

`ChartFrame` is the piece that makes a chart a document: a **title**, an optional description, the plot, the
**legend** — whose marker matches the shape it names, a line for a line chart, a filled area, a bar, a point —
and, below it, `ChartTable`: the same numbers as a table.

That table is not a nicety. It is the answer for a screen reader, for a reader who prints the page, and for the
reader who wants the number rather than the trend. The plot itself is announced as an image named by the title,
so nobody is told "chart" and left there.

`ChartTooltip` is the hover state, built on the same tokens; Recharts' primitives are re-exported from the package
so an author who needs to go below the wrappers never takes a dependency on Recharts directly — the version stays
ours, and the upgrade stays our problem.

## Accessibility, in one line

Every chart states its subject, offers its numbers, and never relies on colour alone: the series are separated by
shape and position as well as hue, and the legend says which is which.
