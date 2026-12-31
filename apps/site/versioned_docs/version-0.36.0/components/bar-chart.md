---
title: BarChart
---

## BarChart

## Purpose

Comparison across categories, where the gap between two bars is the thing being read. Grouped by default; `stacked`
turns the groups into one bar per category.

The palette, the tokens, the legend markers and the accessibility rules are the same for all four plots; they are
written once on the [LineChart](line-chart.md) page.

## Usage

```tsx
<BarChart
  title='Revenue vs costs'
  data={monthly}
  series={series}
  xKey='month'
  xLabel='Month'
/>
```

<Canvas name="Bars" family="bar-chart" />

<Canvas name="Stacked" family="bar-chart" />

## Fill

Bars are filled with a vertical gradient: a step of the series colour **16% lighter at the top** down to the series
colour at the baseline. It gives the bars direction without inventing a second colour, and it is the same rule in light
and dark.

Sequential bars stay flat — their meaning is the ramp itself, and a gradient on top of a ramp is two scales fighting.

## Ordered categories

Weekdays, buckets, months: an axis whose order already means something takes the sequential ramp with `sequential`
instead of the categorical palette. Intensity then means "more", the way the colour ramp is designed to be read.

<Canvas name="Sequential" family="bar-chart" />

## Extending

The wrappers are a layer over Recharts, not a replacement: anything Recharts can draw is one child away.
`ReferenceLine`, `ReferenceArea`, `Brush`, `Legend` and the rest are re-exported from the package, so a consumer never
depends on Recharts directly.

```tsx
<BarChart title='Revenue vs costs' data={monthly} series={series} xKey='month'>
  <ReferenceLine y={1500} stroke='var(--rdk-chart-axis)' strokeDasharray='4 4' />
</BarChart>
```

<Canvas name="WithReference" family="bar-chart" />
