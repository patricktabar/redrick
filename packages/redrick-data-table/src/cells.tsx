import type { CellContext, RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import type { DataTableFeatures } from './data-table.tsx';

export type CellTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

/**
 * Cell renderers for the property types a Notion-style table needs. They take the TanStack cell
 * context, so they drop straight into a column definition: `{ accessorKey: 'status', cell: statusCell }`.
 */

/** Status or select: a tinted pill whose ink and border come from the tone roles, not the canvas. */
export function statusCell<TData extends RowData>(context: CellContext<DataTableFeatures, TData>) {
  const value = context.getValue();
  if (value == null || value === '') return <span className='rdk-data-table__empty'>—</span>;
  const meta = context.column.columnDef.meta as
    | { tone?: CellTone | ((value: unknown) => CellTone) }
    | undefined;
  const tone = (typeof meta?.tone === 'function' ? meta.tone(value) : meta?.tone) ?? 'neutral';
  return (
    <span
      className='rdk-data-table__pill'
      data-tone={tone}
    >
      {String(value)}
    </span>
  );
}

/** Numbers are right-aligned and tabular, so columns of figures line up digit by digit. */
export function numberCell<TData extends RowData>(context: CellContext<DataTableFeatures, TData>) {
  const value = context.getValue();
  /* The em dash still right-aligns and keeps tabular figures: an empty cell in a numeric column is a
     number that is missing, not text. */
  if (value == null || value === '') return <span className='rdk-data-table__number rdk-data-table__empty'>—</span>;
  const format = (context.column.columnDef.meta as { format?: (value: number) => string } | undefined)?.format;
  const numeric = Number(value);
  return (
    <span className='rdk-data-table__number'>{format ? format(numeric) : numeric.toLocaleString('en-US')}</span>
  );
}

/** Dates keep the machine value in `dateTime` and the human value in the cell. */
export function dateCell<TData extends RowData>(context: CellContext<DataTableFeatures, TData>) {
  const value = context.getValue();
  if (value == null || value === '') return <span className='rdk-data-table__empty'>—</span>;
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return <span className='rdk-data-table__empty'>—</span>;
  const style = (context.column.columnDef.meta as { dateStyle?: 'short' | 'medium' | 'relative' } | undefined)?.dateStyle;
  const text =
    style === 'relative'
      ? new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
          Math.round((date.getTime() - Date.now()) / 86_400_000),
          'day',
        )
      : new Intl.DateTimeFormat('en', { dateStyle: style ?? 'medium' }).format(date);
  return (
    <time
      className='rdk-data-table__date'
      dateTime={date.toISOString()}
    >
      {text}
    </time>
  );
}

/** People: initials avatar plus name, the two things a row of owners is scanned for. */
export function personCell<TData extends RowData>(context: CellContext<DataTableFeatures, TData>) {
  const value = context.getValue() as { name?: string; meta?: string } | string | null;
  if (!value) return <span className='rdk-data-table__empty'>—</span>;
  const name = typeof value === 'string' ? value : (value.name ?? '');
  const meta = typeof value === 'string' ? undefined : value.meta;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  return (
    <span className='rdk-data-table__person'>
      <span
        className='rdk-data-table__avatar'
        aria-hidden='true'
      >
        {initials}
      </span>
      <span className='rdk-data-table__person-name'>{name}</span>
      {meta ? <span className='rdk-data-table__person-meta'>{meta}</span> : null}
    </span>
  );
}

/** The title column: the one cell that carries the row's identity, so it takes the default ink. */
export function titleCell<TData extends RowData>(context: CellContext<DataTableFeatures, TData>): ReactNode {
  const value = context.getValue();
  if (value == null || value === '') return <span className='rdk-data-table__empty'>Untitled</span>;
  return <span className='rdk-data-table__title'>{String(value)}</span>;
}

/** Identifiers, branches and keys: mono, never wrapped. */
export function codeCell<TData extends RowData>(context: CellContext<DataTableFeatures, TData>) {
  const value = context.getValue();
  if (value == null || value === '') return <span className='rdk-data-table__empty'>—</span>;
  return <code className='rdk-data-table__code'>{String(value)}</code>;
}
