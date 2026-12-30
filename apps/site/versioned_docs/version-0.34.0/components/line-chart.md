---
title: LineChart
---

## LineChart

## Purpose

The default plot: a value over an ordered axis. It is a wrapper over Recharts, not a replacement — what it adds is the
rule that a chart cannot invent a colour. Every series reads `--rdk-chart-1…8` in order, chrome reads
`chart.grid` / `chart.axis` / `chart.label`, and every chart ships a data-table fallback because a picture is not data.

## Anatomy

| Part           | Responsibility                                    |
| -------------- | ------------------------------------------------- |
| `LineChart`    | the plot: grid, axes, the line, the tooltip       |
| `ChartFrame`   | title, description, legend and the table fallback |
| `ChartTable`   | the numbers, inside a `<details>` disclosure      |
| `ChartTooltip` | tokenised tooltip body rendered by Recharts       |

## Usage

```tsx

<LineChart
  title='Revenue vs costs'
  description='Last six months, in USD'
  data={monthly}
  series={[
    { key: 'revenue', label: 'Revenue', format: (v) => `$${v}` },
    { key: 'costs', label: 'Costs', format: (v) => `$${v}` },
  ]}
  xKey='month'
  xLabel='Month'
/>
```

<Canvas name="Line" family="line-chart" />

## Palette

Series colour comes from position, not from the data: the first series is always `chart-1`. Nine series restart the
cycle, which is a signal to split the chart rather than a feature.

| Role            | Token                             |
| --------------- | --------------------------------- |
| Series          | `--rdk-chart-1` … `--rdk-chart-8` |
| Grid            | `--rdk-chart-grid`                |
| Axis            | `--rdk-chart-axis`                |
| Tick labels     | `--rdk-chart-label`               |
| Track (not yet) | `--rdk-chart-track`               |
| Ordered buckets | `--rdk-chart-sequential-1…5`      |

## Sizes

`height` sets the plot box; the frame, legend and table flow around it.

<Canvas name="DashboardCard" family="line-chart" />

## Legend

The swatch matches the shape in the plot, not just its colour: a rule with the active dot for a line chart, a filled
wash for an area, a rounded square for a bar, a dot for a scatter. Colour alone is a weak carrier — shape survives
greyscale printing, colour-blind palettes and a glance.

The marker is chosen by the wrapper (`marker` on `ChartFrame`, so a hand-built chart can pass it too).

## Tokens

| Variable                          | Default                          |
| --------------------------------- | -------------------------------- |
| `--rdk-chart-1` … `--rdk-chart-8` | categorical seeds, OKLCH-derived |
| `--rdk-chart-grid`                | `--rdk-color-neutral-4`          |
| `--rdk-chart-axis`                | `--rdk-color-neutral-8`          |
| `--rdk-chart-label`               | `--rdk-color-neutral-11`         |
| `--rdk-chart-track`               | `--rdk-color-neutral-5`          |
| `--rdk-chart-sequential-1…5`      | accent ramp 3, 5, 7, 9, 11       |

`--rdk-chart-track` is the fill for the part of a bar that has not happened yet — a progress row, a schedule, a budget
consumed. It is the one chart role that is *quiet*: `chart-sequential-1` and `chart-grid` measure 1.16:1 and 1.24:1 on
the light card, a 6px bar you cannot see, and the categorical seeds are all saturated. The track wants about 1.5:1
against the card face in **each** scheme, which is what `neutral-5` gives — an alias, not a new ramp step.

Pick it by what the empty part means, not by what is left over. A filled bar and an unfilled one are one quantity seen
two ways; the moment the empty part is a different *thing* — a target, a capacity, an estimate — it is a second series
and it takes a categorical colour.

## States

| State         | Behaviour                                                                                |
| ------------- | ---------------------------------------------------------------------------------------- |
| hover         | tooltip with the series name and the formatted value                                     |
| no data       | the frame still renders its title; the plot is empty and the table shows the header only |
| hidden legend | `showLegend={false}` for sparkline-sized charts                                          |
| hidden grid   | `showGrid={false}` when the chart sits on a tinted surface                               |

## Accessibility

- The plot is `role="img"` with the chart title as its accessible name, and the table below is the real content.
- `ChartTable` renders one row per data point and one column per series, with a row header on the category.
- The legend repeats the series names as text, so colour is never the only carrier of identity.
- The tooltip is a supplementary view: nothing in it is required to understand the chart.

## Do / Don't

| Do                                     | Don't                                    |
| -------------------------------------- | ---------------------------------------- |
| Keep series order stable across charts | Reorder series so colours change meaning |
| Let the table carry the numbers        | Encode values only in bar length         |
| Cap a chart at ~6 series               | Plot 12 lines and call it a palette      |

## Related

Components/BarChart · Components/AreaChart · Components/ScatterChart · Components/ChartParts · Foundations/Color
