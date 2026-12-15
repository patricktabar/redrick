export { AreaChart, BarChart, LineChart, ScatterChart, type ChartProps, type ScatterChartProps } from './charts.tsx';
export { ActivityRing, type ActivityRingProps, type ActivityRingSegment } from './activity-ring.tsx';
export { Beam, type BeamProps } from './beam.tsx';
export { ChartFrame, type ChartFrameProps } from './chart-frame.tsx';
export { ChartTable, type ChartTableProps } from './chart-table.tsx';
export { ChartTooltip, type ChartTooltipProps } from './chart-tooltip.tsx';
export { chartTheme } from './theme.ts';
export {
  CHART_CHROME,
  SERIES_TOKENS,
  sequentialColor,
  sequentialStep,
  seriesColor,
  type SeriesSpec,
} from './series.ts';

/**
 * The Recharts pieces a chart author reaches for when the wrappers are not enough. Re-exported so a
 * consumer never depends on Recharts directly: the version is ours, and an upgrade is our problem.
 */
export {
  Brush,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
