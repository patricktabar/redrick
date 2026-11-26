import {
  Area,
  AreaChart as RechartsAreaChart,
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartFrame, type ChartFrameProps } from './chart-frame.tsx';
import { ChartTooltip } from './chart-tooltip.tsx';
import { CHART_CHROME, seriesColor, type SeriesSpec } from './series.ts';

export interface ChartProps extends Omit<ChartFrameProps, 'children'> {
  stacked?: boolean;
  showGrid?: boolean;
}

const axisProps = {
  stroke: CHART_CHROME.axis,
  tick: { fill: CHART_CHROME.label, fontSize: 12 },
  tickLine: false,
  axisLine: { stroke: CHART_CHROME.axis },
} as const;

const margin = { top: 8, right: 12, bottom: 8, left: 0 } as const;

/** Shared axes, grid and tooltip. Recharts resolves these as children of the concrete chart. */
function ChartScaffold({ series, xKey, showGrid = true }: { series: SeriesSpec[]; xKey: string; showGrid?: boolean }) {
  return (
    <>
      {showGrid ? (
        <CartesianGrid
          stroke={CHART_CHROME.grid}
          strokeDasharray='3 3'
          vertical={false}
        />
      ) : null}
      <XAxis
        dataKey={xKey}
        {...axisProps}
      />
      <YAxis
        {...axisProps}
        width={48}
      />
      <Tooltip
        content={<ChartTooltip series={series} />}
        cursor={{ stroke: CHART_CHROME.axis, strokeDasharray: '3 3' }}
      />
    </>
  );
}

export function LineChart({ data, series, xKey, showGrid, ...frame }: Omit<ChartProps, 'stacked'>) {
  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      {...frame}
    >
      <ResponsiveContainer
        width='100%'
        height='100%'
      >
        <RechartsLineChart
          data={data}
          margin={margin}
        >
          <ChartScaffold
            series={series}
            xKey={xKey}
            showGrid={showGrid}
          />
          {series.map((s, index) => (
            <Line
              key={s.key}
              type='monotone'
              dataKey={s.key}
              name={s.label}
              stroke={seriesColor(index)}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3 }}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function BarChart({ data, series, xKey, stacked = false, showGrid, ...frame }: ChartProps) {
  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      {...frame}
    >
      <ResponsiveContainer
        width='100%'
        height='100%'
      >
        <RechartsBarChart
          data={data}
          margin={margin}
        >
          <ChartScaffold
            series={series}
            xKey={xKey}
            showGrid={showGrid}
          />
          {series.map((s, index) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId={stacked ? 'stack' : undefined}
              fill={seriesColor(index)}
              radius={2}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function AreaChart({ data, series, xKey, stacked = false, showGrid, ...frame }: ChartProps) {
  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      {...frame}
    >
      <ResponsiveContainer
        width='100%'
        height='100%'
      >
        <RechartsAreaChart
          data={data}
          margin={margin}
        >
          <ChartScaffold
            series={series}
            xKey={xKey}
            showGrid={showGrid}
          />
          {series.map((s, index) => (
            <Area
              key={s.key}
              type='monotone'
              dataKey={s.key}
              name={s.label}
              stackId={stacked ? 'stack' : undefined}
              stroke={seriesColor(index)}
              fill={seriesColor(index)}
              fillOpacity={0.18}
              strokeWidth={2}
            />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
