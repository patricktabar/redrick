---
title: AreaChart
---

## AreaChart

## Purpose

An ordered series where the volume under the line carries meaning — the change is read as a quantity, not a position.
`stacked` puts several series on one base, which is the only honest way to compare parts of a total over time.

The palette, the tokens, the legend markers and the accessibility rules are the same for all four plots; they are
written once on the [LineChart](line-chart.md) page.

## Usage

```tsx
<AreaChart
  title='Cumulative revenue'
  data={monthly}
  series={series}
  xKey='month'
  xLabel='Month'
  stacked
/>
```

<Canvas name="Area" family="area-chart" />

<Canvas name="Single" family="area-chart" />

## Fill

Areas keep a solid 18% wash with a 2px stroke. A gradient would muddy the overlap between stacked series, and the
overlap is exactly what a stacked area is for.
