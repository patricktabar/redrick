import {
  Area,
  AreaChart as RechartsAreaChart,
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart as RechartsScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { ChartFrame, type ChartFrameProps } from './chart-frame.tsx';
import { ChartTooltip } from './chart-tooltip.tsx';
import { CHART_CHROME, sequentialColor, sequentialStep, seriesColor, type SeriesSpec } from './series.ts';

export interface ChartProps extends Omit<ChartFrameProps, 'children'> {
  stacked?: boolean;
  showGrid?: boolean;
  /**
   * Recharts draws every series in by default — the line's `stroke-dasharray` is animated from zero,
   * a bar grows from the baseline. Off unless asked for, for three reasons: the plot is unreadable
   * while it draws (a screenshot two seconds after mount can catch two dots at the left edge), the
   * animation is Recharts' inline JS so `prefers-reduced-motion` does not reach it, and a chart that
   * draws itself makes every visual baseline a race.
   */
  animate?: boolean;
  /**
   * Escape hatch: any Recharts child (`ReferenceLine`, `ReferenceArea`, `Brush`, `Legend`,
   * `Customized`…) is rendered inside the plot after the series. The wrappers style what they own
   * and get out of the way of what they do not.
   */
  children?: ReactNode;
}

const axisProps = {
  stroke: CHART_CHROME.axis,
  tick: { fill: CHART_CHROME.label, fontSize: 12 },
  tickLine: false,
  axisLine: { stroke: CHART_CHROME.axis },
} as const;

const MARGIN = { top: 8, right: 12, bottom: 8, left: 0 } as const;
const MARGIN_RTL = { top: 8, right: 0, bottom: 8, left: 12 } as const;

/**
 * Charts read direction from the document, not from props: a chart inside an `<html dir="rtl">`
 * app cannot be laid out left-to-right without lying about the reading order. A `dir` set on an
 * inner element only is out of scope.
 */
function useRtl(): boolean {
  const [rtl, setRtl] = useState(false);
  useEffect(() => {
    const read = () => setRtl(document.documentElement.dir === 'rtl');
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
    return () => observer.disconnect();
  }, []);
  return rtl;
}

/** Axes mirror as a unit: time runs right-to-left and the value axis moves to the right edge. */
export function axisLayout(rtl: boolean) {
  return {
    margin: rtl ? MARGIN_RTL : MARGIN,
    xReversed: rtl,
    yOrientation: (rtl ? 'right' : 'left') as 'right' | 'left',
  };
}

/** Shared axes, grid and tooltip. Recharts resolves these as children of the concrete chart. */
/** Thousands separators by default: `32000` on an axis is a readability bug, not a style choice. */
const defaultNumber = new Intl.NumberFormat('en').format;

function ChartScaffold({
  series,
  xKey,
  showGrid = true,
  rtl,
}: {
  series: SeriesSpec[];
  xKey: string;
  showGrid?: boolean;
  rtl: boolean;
}) {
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
        reversed={rtl}
        {...axisProps}
      />
      <YAxis
        orientation={rtl ? 'right' : 'left'}
        {...axisProps}
        width={48}
        tickFormatter={(value: number) => (series[0]?.format ? series[0].format(Number(value)) : defaultNumber(Number(value)))}
      />
      <Tooltip
        content={<ChartTooltip series={series} />}
        cursor={{ stroke: CHART_CHROME.axis, strokeDasharray: '3 3' }}
      />
    </>
  );
}

export function LineChart({ data, series, xKey, showGrid, animate = false, children, ...frame }: Omit<ChartProps, 'stacked'>) {
  const rtl = useRtl();
  const layout = axisLayout(rtl);
  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      marker='line'
      {...frame}
    >
      <ResponsiveContainer
        width='100%'
        height='100%'
      >
        <RechartsLineChart
          data={data}
          margin={layout.margin}
        >
          <ChartScaffold
            series={series}
            xKey={xKey}
            showGrid={showGrid}
            rtl={rtl}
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
              isAnimationActive={animate}
            />
          ))}
          {children}
        </RechartsLineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function BarChart({
  data,
  series,
  xKey,
  stacked = false,
  showGrid,
  sequential = false,
  animate = false,
  children,
  ...frame
}: ChartProps & { sequential?: boolean }) {
  const rtl = useRtl();
  const layout = axisLayout(rtl);
  // Gradient ids must be unique per chart: two charts on one page with the same series key would
  // otherwise share a fill and one would silently take the other's colours.
  const uid = useId().replace(/[:]/g, '');
  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      marker='bar'
      {...frame}
    >
      <ResponsiveContainer
        width='100%'
        height='100%'
      >
        <RechartsBarChart
          data={data}
          margin={layout.margin}
        >
          {sequential ? null : (
            <defs>
              {series.map((s, index) => (
                <linearGradient
                  key={s.key}
                  id={`${uid}-${s.key}`}
                  x1='0'
                  y1='0'
                  x2='0'
                  y2='1'
                >
                  {/* The top of a bar is one step lighter than its base: a fill with a direction,
                      not a flat block. 16% measured as the point where it reads without gloss. */}
                  <stop
                    offset='0%'
                    stopColor={`color-mix(in oklab, ${seriesColor(index)} 84%, white)`}
                  />
                  <stop
                    offset='100%'
                    stopColor={seriesColor(index)}
                  />
                </linearGradient>
              ))}
            </defs>
          )}
          <ChartScaffold
            series={series}
            xKey={xKey}
            showGrid={showGrid}
            rtl={rtl}
          />
          {series.map((s) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId={stacked ? 'stack' : undefined}
              fill={sequential ? undefined : `url(#${uid}-${s.key})`}
              radius={2}
              isAnimationActive={animate}
            >
              {sequential
                ? data.map((_, point) => (
                    <Cell
                      key={point}
                      fill={sequentialColor(sequentialStep(point, data.length))}
                    />
                  ))
                : null}
            </Bar>
          ))}
          {children}
        </RechartsBarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function AreaChart({ data, series, xKey, stacked = false, showGrid, animate = false, children, ...frame }: ChartProps) {
  const rtl = useRtl();
  const layout = axisLayout(rtl);
  /*
   * One gradient per series, and one id per chart: two charts on a page would otherwise share
   * `url(#rdk-area-0)` and the second would paint the first's colours. `useId` gives a stable id per
   * instance; the colons React puts in it are stripped because a fragment identifier has to survive
   * `url()`.
   */
  const chartId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      marker='area'
      {...frame}
    >
      <ResponsiveContainer
        width='100%'
        height='100%'
      >
        <RechartsAreaChart
          data={data}
          margin={layout.margin}
        >
          <ChartScaffold
            series={series}
            xKey={xKey}
            showGrid={showGrid}
            rtl={rtl}
          />
          <defs>
            {series.map((s, index) => (
              <linearGradient
                key={s.key}
                id={`${chartId}-${index}`}
                x1='0'
                y1='0'
                x2='0'
                y2='1'
              >
                {/* The series colour holds at the line and lets go at the baseline: a flat 18% wash
                    reads as a coloured block, a gradient reads as a volume. */}
                <stop
                  offset='0%'
                  stopColor={seriesColor(index)}
                  stopOpacity={0.32}
                />
                <stop
                  offset='100%'
                  stopColor={seriesColor(index)}
                  stopOpacity={0.02}
                />
              </linearGradient>
            ))}
          </defs>
          {series.map((s, index) => (
            <Area
              key={s.key}
              type='monotone'
              dataKey={s.key}
              name={s.label}
              stackId={stacked ? 'stack' : undefined}
              stroke={seriesColor(index)}
              fill={`url(#${chartId}-${index})`}
              fillOpacity={1}
              strokeWidth={2}
              isAnimationActive={animate}
            />
          ))}
          {children}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export interface ScatterChartProps extends Omit<ChartFrameProps, 'series' | 'xKey' | 'children' | 'marker'> {
  xKey: string;
  yKey: string;
  series: SeriesSpec[];
  /** Any Recharts child, rendered after the points. */
  children?: ReactNode;
  xLabel?: string;
  yLabel?: string;
}

/**
 * Two measured values against each other. One series only: a scatter with two colours is almost
 * always a bar chart that lost its categories.
 */
export function ScatterChart({ data, series, xKey, yKey, xLabel, yLabel, children, ...frame }: ScatterChartProps) {
  const rtl = useRtl();
  const layout = axisLayout(rtl);
  return (
    <ChartFrame
      data={data}
      series={series}
      xKey={xKey}
      xLabel={xLabel}
      marker='point'
      {...frame}
    >
      <ResponsiveContainer
        width='100%'
        height='100%'
      >
        <RechartsScatterChart margin={layout.margin}>
          <CartesianGrid
            stroke={CHART_CHROME.grid}
            strokeDasharray='3 3'
          />
          <XAxis
            type='number'
            dataKey={xKey}
            name={xLabel}
            reversed={rtl}
            {...axisProps}
          />
          <YAxis
            type='number'
            dataKey={yKey}
            name={yLabel}
            orientation={layout.yOrientation}
            width={48}
            {...axisProps}
          />
          <Tooltip
            cursor={{ stroke: CHART_CHROME.axis, strokeDasharray: '3 3' }}
            content={<ChartTooltip series={series} />}
          />
          <Scatter
            data={data}
            fill={seriesColor(0)}
            fillOpacity={0.85}
          />
          {children}
        </RechartsScatterChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
