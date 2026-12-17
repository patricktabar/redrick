---
title: Charts
---

# Charts

`@patricktabar/redrick-react-charts` ships four shapes — line, bar, area, scatter — on top of Recharts, with
the palette, axes, tooltip, legend and table fallback already solved. The rules below are the ones
that keep a dashboard readable; none of them is enforced by types.

## Pick the shape from the question

| Question                               | Shape                  | Why                                             |
| -------------------------------------- | ---------------------- | ----------------------------------------------- |
| How did it change over time?           | Line                   | Slope is the thing being read                   |
| How does it compare across categories? | Bar                    | Length is easier to compare than position       |
| Cumulative volume over time?           | Area                   | The filled shape is the quantity, not the trend |
| Share of a whole, one moment           | Horizontal bar         | Pies fail at more than three slices             |
| One number, with context               | Metric card, not chart | A single value in a chart is decoration         |

Two series is comfortable, four is the limit before the legend becomes the story. If a fifth is
tempting, the chart is answering two questions.

## Colour

- Series take `--rdk-chart-1…8` in fixed order; order is meaning, so do not reorder series between
  charts in one screen.
- The ramp is categorical, not semantic: red in slot 4 does not mean "bad".
- It follows the theme: the eight series rotate off the family's accent hue, so a warm theme draws
  terracotta and ochre where the default draws indigo. Do not hard-code a series colour — a chart that
  ignores the theme is the one thing on the page that does.
- For intensity (heat maps, cohort grids) use the sequential ramp `--rdk-chart-sequential-1…5` via
  `sequential` on `BarChart` (or `sequentialColor(sequentialStep(i, n))` yourself), and keep the
  direction of "more" consistent across the page.
- Never colour a series to match a status token (`--rdk-color-fg-danger`); the two palettes coexist
  and would be read as the same signal.

## Axes, labels and numbers

- Value axis starts at zero for bars and areas; lines may crop when the question is about change,
  but say so in the description.
- `xLabel` names the unit ("Week", "Month") — a chart without a unit gets misread once and distrusted
  forever.
- The tooltip and the table both format through the series' `format`, so currency and percentages
  cannot disagree between them.
- Under RTL the time axis reverses and the value axis moves right; nothing needs to be configured.

## Accessibility

Every chart is a `<figure>`: the plot is announced as an image named by its title, and the numbers
live in the disclosure table below it — the `Show data table` summary. Keep both; a chart with no
table is unreadable to a screen reader and unverifiable to anyone who needs exact values.

Charts are also the one place where automated accessibility checks cannot help: axe cannot tell that
a 0-based axis jumped to 40. Title, description, unit and table are the contract.

## Embeds

A chart earns its place by answering a question the surrounding text asks. In the console, revenue
sits next to the metric it explains and the build-minutes bar sits next to the deployments table it
summarises; a gallery of charts at the bottom of a page answers nothing.
