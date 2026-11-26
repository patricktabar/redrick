import type { SeriesSpec } from './series.ts';

export interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: Array<{ dataKey?: string | number; value?: number | string; color?: string }>;
  series: SeriesSpec[];
}

/** Recharts' default tooltip is unstyled div soup; this one is a surface with tokens. */
export function ChartTooltip({ active, label, payload, series }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className='rdk-chart__tooltip'>
      {label !== undefined ? <p className='rdk-chart__tooltip-label'>{label}</p> : null}
      <ul className='rdk-chart__tooltip-list'>
        {payload.map((entry) => {
          const spec = series.find((s) => s.key === entry.dataKey);
          const value = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          return (
            <li
              key={String(entry.dataKey)}
              className='rdk-chart__tooltip-row'
            >
              <span
                className='rdk-chart__tooltip-swatch'
                style={{ background: entry.color }}
                aria-hidden='true'
              />
              <span className='rdk-chart__tooltip-name'>{spec?.label ?? String(entry.dataKey)}</span>
              <span className='rdk-chart__tooltip-value'>{spec?.format ? spec.format(value) : value}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
