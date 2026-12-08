# Analytics drill-down — a trend, then the rows behind it

intent: analytics report chart trend drill down breakdown metrics time series cohort funnel
when: the user starts from a trend and needs the records that produced it. The chart is the question, the table is the evidence.
priority: the time window and the metric, then the trend, then the breakdown, then the rows.
sections:
1. Page.Header — the metric's name, the comparison window (2026 vs 2025), and the range control.
2. Chart — one metric, one window, labelled axes and a tooltip that says the exact value and the date.
3. Breakdown — a `SegmentedControl` of dimensions (by plan, by channel), not a dropdown of twenty.
4. Table — the same numbers as the chart, same order, so the two can be checked against each other.
5. Export — secondary, in the header, never the primary action of the page.
rhythm: header to chart 24px (space-600), chart to breakdown 16px (space-400), breakdown to table 8px (space-200).
type: metric value metric, axis labels label-sm, table cells tabular, comparison body-sm in fg-muted.
avoid: a chart without its query stated (metric + window + dimension); two charts that share an axis but not a scale; a legend that requires hovering to identify a series; a range that resets on navigation.
checklist:
- The chart states metric, window and dimension in words on the page.
- Clicking a series or a bucket filters the table below; the filter is visible and removable.
- The table totals equal the chart's total.
- Every chart has a text alternative (ChartTable) for screen readers and exports.
sources: nng-hierarchy, carbon-spacing, redrick

## Why

A number nobody can trace is a number nobody acts on. The table under the chart is not duplication: it is
the proof, and it is the only version that survives a screenshot, an export or a screen reader. WCAG also
requires the text alternative, so the table earns its place twice.
sources: wcag-contrast

## What the family gives you

`ChartFrame`, `LineChart`/`BarChart`/`AreaChart` for the trend, `ChartTable` for the text alternative,
`DataTable` for the rows, `SegmentedControl` for the dimension, `MetricsCard` for the headline figure.
