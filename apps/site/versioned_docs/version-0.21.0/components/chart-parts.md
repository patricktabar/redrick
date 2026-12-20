---
title: Chart parts
---

## ChartParts

## Purpose

The three pieces a chart is made of, for the chart the wrappers do not cover. `ChartFrame` owns everything around a
plot — title, description, legend, the `<details>` disclosure that hides the numbers — and takes whatever you put
inside it.

## Anatomy

| Part           | Responsibility                                                    |
| -------------- | ----------------------------------------------------------------- |
| `ChartFrame`   | title, description, legend, and the table fallback                |
| `ChartTable`   | the numbers, one row per point, one column per series             |
| `ChartTooltip` | the tokenised tooltip body Recharts renders on hover              |

## Usage

`ChartFrame` needs the data even when it does not draw it: the frame is also the table, and a chart whose numbers live
somewhere else is a chart nobody can check.

```tsx
<ChartFrame title='Revenue vs costs' data={monthly} series={series} xKey='month' marker='line'>
  {/* your Recharts plot */}
</ChartFrame>
```

<Canvas name="Frame" family="chart-parts" />

`ChartTable` on its own is for the case where the picture is elsewhere: a card, a CSV preview, a printed report.

<Canvas name="Table" family="chart-parts" />

## Theming

`chartTheme` is the object every colour, stroke width, fill opacity, margin and the 280px default height come from. A
hand-built chart takes its styling from it, so the rule holds: the theme object is the only place a chart colour or a
tick size is decided.

## Related

Components/LineChart · Components/BarChart · Components/AreaChart · Components/ScatterChart
