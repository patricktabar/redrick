import type { CSSProperties, ReactNode } from 'react';
import { ChartTable } from './chart-table.tsx';
import { seriesColor, type SeriesSpec } from './series.ts';

export interface ChartFrameProps {
  title: string;
  description?: string;
  data: Array<Record<string, unknown>>;
  series: SeriesSpec[];
  xKey: string;
  xLabel?: string;
  height?: number;
  showLegend?: boolean;
  /**
   * What the legend swatch draws: a line for a line chart, a filled area, a bar, a point. The
   * marker is not decoration — it tells the eye which shape to look for in the plot.
   */
  marker?: 'line' | 'area' | 'bar' | 'point';
  /** Rendered by the chart wrappers: grid, axes, series. */
  children: ReactNode;
}

/**
 * Title, chart, legend and the table fallback. The plot is announced as an image named by the
 * title, so a screen reader is told what the picture is and offered the numbers below it.
 */
export function ChartFrame({
  title,
  description,
  data,
  series,
  xKey,
  xLabel,
  height = 280,
  showLegend = true,
  marker = 'bar',
  children,
}: ChartFrameProps) {
  return (
    <figure className='rdk-chart'>
      <figcaption className='rdk-chart__caption'>
        <span className='rdk-chart__title'>{title}</span>
        {description ? <span className='rdk-chart__description'>{description}</span> : null}
      </figcaption>
      <div
        className='rdk-chart__plot'
        role='img'
        aria-label={title}
        style={{ blockSize: `${height}px` }}
      >
        {children}
      </div>
      {showLegend ? (
        <div className='rdk-chart__legend'>
          {series.map((s, index) => (
            <span
              key={s.key}
              className='rdk-chart__legend-item'
            >
              <span
                className='rdk-chart__legend-swatch'
                data-marker={marker}
                style={{ '--rdk-swatch': seriesColor(index) } as CSSProperties}
                aria-hidden='true'
              />
              {s.label}
            </span>
          ))}
        </div>
      ) : null}
      <ChartTable
        caption={title}
        data={data}
        series={series}
        xKey={xKey}
        xLabel={xLabel}
      />
    </figure>
  );
}
