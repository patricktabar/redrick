import { CHART_CHROME, seriesColor, SERIES_TOKENS } from './series.ts';

/**
 * The styling contract, not a component. Recharts owns the geometry, the interaction and the
 * long tail of features; this object owns what a chart should *look* like in Redrick, so a chart
 * composed by hand still lands on the same ink, grid and palette as the wrappers.
 *
 * The wrappers are a thin layer: they add a frame, a legend, a table fallback and these props.
 * Anything else Recharts can draw is reachable by passing children (`<ReferenceLine>`, `<Brush>`,
 * `<Legend>`, `<RadarChart>` even) and styling it from here.
 */
export const chartTheme = {
  /** Categorical palette in reading order; index 8 wraps. */
  palette: SERIES_TOKENS.map((token) => `var(${token})`),
  seriesColor,
  chrome: CHART_CHROME,
  /** Spread onto `<XAxis>` / `<YAxis>`. */
  axis: {
    stroke: CHART_CHROME.axis,
    tick: { fill: CHART_CHROME.label, fontSize: 12 },
    tickLine: false,
    axisLine: { stroke: CHART_CHROME.axis },
  },
  /** Spread onto `<CartesianGrid>`. Horizontal only: vertical rules fight the data. */
  grid: {
    stroke: CHART_CHROME.grid,
    strokeDasharray: '3 3',
    vertical: false,
  },
  /** Spread onto `<Line>` / `<Area>`; bars keep the 2px radius instead. */
  stroke: 2,
  areaFillOpacity: 0.18,
  radius: 2,
  height: 280,
  margin: { top: 8, right: 12, bottom: 8, left: 0 },
  marginRtl: { top: 8, right: 0, bottom: 8, left: 12 },
} as const;
