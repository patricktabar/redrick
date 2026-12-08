# @patricktabar/redrick-react-charts

Charts that follow the theme instead of hard-coding a palette. Built on Recharts, wrapped so a consumer
never depends on it directly: the version is ours and an upgrade is our problem.

```bash
pnpm add @patricktabar/redrick-react-charts
```

```tsx
import { BarChart, ChartFrame, ChartTable } from '@patricktabar/redrick-react-charts';
import '@patricktabar/redrick-react-charts/styles.css';
```

| Export | What it is |
| --- | --- |
| `AreaChart`, `BarChart`, `LineChart`, `ScatterChart` | themed series, axes, grid and tooltip |
| `ChartFrame` | title, subtitle and legend chrome around any chart |
| `ChartTable` | the same data as a table, for screen readers and exports |
| `ChartTooltip` | the shared tooltip, formatted with `redrick-formats` |
| `ActivityRing` | a segmented ring for goals and quotas |

Categorical colours are derived from the theme's accent at render time — hue-rotated, chroma floored and
kept at 3:1 against the canvas — so no theme can draw another theme's lines.

## Pairs with

`@patricktabar/redrick-react` for the cards and chrome around a chart, `@patricktabar/redrick-formats` for the numbers in the tooltip.

---

Part of Redrick. MIT.
