# ADR 0004: Charts ship as redrick-react-charts and read only chart tokens

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

Charts were the last family and the easiest place to lose the contract: a charting library wants a colour per
series, and the quickest path is a hard-coded palette in the wrapper.

The name also had to survive a second renderer later; `redrick-charts` would collide with `redrick-vue-charts`.

## Decision

`@patricktabar/redrick-react-charts` wraps Recharts 3.11.1. Series colour comes from position —
`--rdk-chart-1…8` — never from the data; chrome reads `--rdk-chart-grid/axis/label`, ordered buckets read the
five-step accent ramp. Every chart renders `ChartFrame`, whose plot is `role="img"` named by the title, and a
`ChartTable` fallback inside a disclosure with one row per point and one column per series.

## Consequences

- A theme change recolours every chart with no wrapper edits; a categorical palette that reads in both schemes
  is a token decision, recorded with its OKLCH value.
- Nine series restart the palette, which is a signal to split the chart rather than a feature.
- The table fallback is the accessible content, not an afterthought: the picture is never the only copy of the
  data.
