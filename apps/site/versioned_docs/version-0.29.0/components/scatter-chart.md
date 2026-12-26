---
title: ScatterChart
---

## ScatterChart

## Purpose

Two measured values against each other: the shape of the cloud is the answer, not the position of any one point. The
axis is not ordered by category, so `xKey` and `yKey` both take numeric fields.

The palette, the tokens, the legend markers and the accessibility rules are the same for all four plots; they are
written once on the [LineChart](line-chart.md) page.

## Usage

```tsx
<ScatterChart
  title='Duration vs bundle size'
  description='Each point is a deployment'
  data={durations}
  series={[{ key: 'seconds', label: 'Seconds' }]}
  xKey='mb'
  yKey='seconds'
  xLabel='Bundle (MB)'
  yLabel='Seconds'
/>
```

<Canvas name="Scatter" family="scatter-chart" />

## When not to

A scatter with fewer than about a dozen points is a table with extra steps — the numbers are more readable, and
`ChartTable` already renders them. Scatter earns its place when density is the signal.
