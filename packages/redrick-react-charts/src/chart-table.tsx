import type { SeriesSpec } from './series.ts';

export interface ChartTableProps {
  caption: string;
  data: Array<Record<string, unknown>>;
  series: SeriesSpec[];
  xKey: string;
  xLabel?: string;
}

/**
 * The accessible twin of every chart. Screen readers get the numbers, not a picture, and sighted
 * users get them behind a disclosure — the same trade a `<details>` makes everywhere else.
 */
export function ChartTable({ caption, data, series, xKey, xLabel = 'Category' }: ChartTableProps) {
  return (
    <details className='rdk-chart__table-wrap'>
      <summary>Show data table</summary>
      <table className='rdk-chart__table'>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope='col'>{xLabel}</th>
            {series.map((s) => (
              <th
                key={s.key}
                scope='col'
              >
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={String(row[xKey] ?? index)}>
              <th scope='row'>{String(row[xKey] ?? '')}</th>
              {series.map((s) => {
                const raw = row[s.key];
                const value = typeof raw === 'number' ? raw : Number(raw ?? 0);
                return <td key={s.key}>{s.format ? s.format(value) : value}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
