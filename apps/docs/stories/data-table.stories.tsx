import { Button } from '@patricktabar/redrick-react/button';
import {
  DataTable,
  codeCell,
  dateCell,
  numberCell,
  personCell,
  statusCell,
  titleCell,
  type CellTone,
} from '@patricktabar/redrick-data-table';
import type { ColumnDef } from '@tanstack/react-table';
import type { Meta, StoryObj } from '@storybook/react';

interface Deployment {
  id: string;
  name: string;
  status: 'Ready' | 'Building' | 'Failed' | 'Queued';
  branch: string;
  owner: { name: string; meta?: string };
  deployed: string;
  duration: number;
  commits: number;
  region: string;
  note?: string;
}

const statuses: Deployment['status'][] = ['Ready', 'Building', 'Failed', 'Queued'];

const toneFor = (status: Deployment['status']): CellTone =>
  status === 'Ready' ? 'success' : status === 'Failed' ? 'danger' : status === 'Building' ? 'accent' : 'neutral';

const deployment = (index: number): Deployment => ({
  id: `d${index}`,
  name: `${['Apollo', 'Comet', 'Docs', 'Atlas'][index % 4]} · ${['production', 'preview', 'staging'][index % 3]}`,
  status: statuses[index % 4]!,
  branch: ['main', 'feat/radius', 'fix/checkout', 'docs/stories'][index % 4]!,
  owner: {
    name: ['Ada Lovelace', 'Grace Hopper', 'Emily Adams', 'Danilo Ferreira'][index % 4]!,
    meta: index % 4 === 0 ? 'owner' : undefined,
  },
  deployed: new Date(Date.now() - index * 26 * 3_600_000).toISOString(),
  duration: 12_000 + index * 3_000,
  commits: 1 + (index % 12),
  region: ['fra1', 'iad1', 'sfo1'][index % 3]!,
  note: index % 5 === 0 ? 'Waiting on the design review before promoting this build to production.' : undefined,
});

const rows: Deployment[] = Array.from({ length: 8 }, (_, index) => deployment(index));
const manyRows: Deployment[] = Array.from({ length: 60 }, (_, index) => deployment(index));

const columns: ColumnDef<Deployment, never>[] = [
  { accessorKey: 'name', header: 'Deployment', cell: titleCell, size: 240 },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: statusCell,
    meta: { tone: (value: unknown) => toneFor(value as Deployment['status']) },
    size: 120,
  },
  { accessorKey: 'branch', header: 'Branch', cell: codeCell, size: 160 },
  { accessorKey: 'owner', header: 'Owner', cell: personCell, size: 200 },
  { accessorKey: 'commits', header: 'Commits', cell: numberCell, meta: { align: 'end' }, size: 100 },
  {
    accessorKey: 'duration',
    header: 'Duration',
    cell: numberCell,
    meta: { align: 'end', format: (value: number) => `${Math.round(value / 1000)}s` },
    size: 110,
  },
  { accessorKey: 'deployed', header: 'Deployed', cell: dateCell, meta: { dateStyle: 'relative' }, size: 140 },
];

const base = { label: 'Deployments', data: rows, columns, rowHeaderColumn: 'name' } as const;

const meta = { title: 'Components/DataTable' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** The default shape: sticky header, pinned first column, sortable, selectable. */
export const Playground: Story = {
  render: () => (
    <div style={{ maxInlineSize: '68rem' }}>
      <DataTable
        {...base}
        selectionMode='multiple'
        getRowId={(row: Deployment) => row.id}
      />
    </div>
  ),
};

/** Selection is a checkbox column with a tri-state header; the bulk bar is the app's composition. */
export const SelectionWithBulkActions: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--rdk-space-200)',
          padding: 'var(--rdk-space-150) var(--rdk-space-200)',
          borderRadius: 'var(--rdk-radius-sm)',
          background: 'var(--rdk-tone-accent-subtle)',
          color: 'var(--rdk-tone-accent-on-subtle)',
          fontSize: 'var(--rdk-font-size-body-sm)',
        }}
      >
        <strong>2 selected</strong>
        <span>Promote, archive or delete without opening a row.</span>
        <span style={{ marginInlineStart: 'auto', display: 'flex', gap: 'var(--rdk-space-100)' }}>
          <Button size='sm'>Promote</Button>
          <Button
            size='sm'
            emphasis='outline'
          >
            Archive
          </Button>
        </span>
      </div>
      <DataTable
        {...base}
        selectionMode='multiple'
        defaultSelectedKeys={['d0', 'd1']}
        getRowId={(row: Deployment) => row.id}
      />
    </div>
  ),
};

/** A sorted table announces its order through `aria-sort`; the caret is a consequence of that state. */
export const Sorted: Story = {
  render: () => (
    <DataTable
      {...base}
      sorting={[{ id: 'duration', desc: true }]}
      getRowId={(row: Deployment) => row.id}
    />
  ),
};

/** Rows follow the density scale, so a compact screen does not need a second table component. */
export const Compact: Story = {
  render: () => (
    <div data-rdk-density='compact'>
      <DataTable
        {...base}
        getRowId={(row: Deployment) => row.id}
      />
    </div>
  ),
};

/** More columns than fit: the first stays pinned while the rest scrolls sideways. */
export const WideWithPinnedColumn: Story = {
  render: () => (
    <div style={{ maxInlineSize: '46rem' }}>
      <DataTable
        {...base}
        columns={[
          ...columns,
          { accessorKey: 'region', header: 'Region', cell: codeCell, size: 110 },
          {
            accessorKey: 'note',
            header: 'Note',
            cell: (context) => (
              <span style={{ color: 'var(--rdk-color-fg-muted)' }}>{String(context.getValue() ?? '—')}</span>
            ),
            size: 260,
          },
        ]}
        getRowId={(row: Deployment) => row.id}
      />
    </div>
  ),
};

/** Long values truncate in one line; the full value stays in the DOM for assistive tech. */
export const LongValues: Story = {
  render: () => (
    <div style={{ maxInlineSize: '34rem' }}>
      <DataTable
        {...base}
        getRowId={(row: Deployment) => row.id}
      />
    </div>
  ),
};

/** Sixty rows: the header stays put while the body scrolls, which is why it is sticky. */
export const ManyRows: Story = {
  render: () => (
    <div style={{ maxBlockSize: '20rem' }}>
      <DataTable
        label='Deployments, sixty rows'
        data={manyRows}
        columns={columns}
        rowHeaderColumn='name'
        selectionMode='multiple'
        getRowId={(row: Deployment) => row.id}
      />
    </div>
  ),
};

/** Column visibility is data, not a rebuild: hide by id and the model omits them everywhere. */
export const HiddenColumns: Story = {
  render: () => (
    <DataTable
      {...base}
      hiddenColumns={['commits', 'deployed']}
      getRowId={(row: Deployment) => row.id}
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <DataTable
      label='Deployments, empty'
      data={[]}
      columns={columns}
      emptyState='No deployments yet. The first build will appear here.'
    />
  ),
};

/** Drag the edge of a header: React Aria owns the width while the drag runs, the model keeps the data. */
export const Resizable: Story = {
  render: () => (
    <DataTable
      {...base}
      resizable
      getRowId={(row: Deployment) => row.id}
    />
  ),
};

/** A row that opens: the detail is a row of its own, spanning every column, under the row it belongs to. */
export const ExpandableRows: Story = {
  render: () => (
    <DataTable
      {...base}
      resizable
      getRowId={(row: Deployment) => row.id}
      subRow={(row) => (
        <div style={{ display: 'grid', gap: 'var(--rdk-space-100)' }}>
          <strong style={{ color: 'var(--rdk-color-fg-default)' }}>{row.name}</strong>
          <span>
            {row.branch} · {row.commits} commits · {Math.round(row.duration / 1000)}s · {row.region}
          </span>
          <span>{row.note ?? 'No deploy notes for this run.'}</span>
        </div>
      )}
    />
  ),
};

/** Grouped by status: a group opens, counts its rows, and the numeric columns answer with a total. */
export const Grouped: Story = {
  render: () => {
    const groupedColumns = columns.map((column) => {
      if (column.id === 'commits') return { ...column, aggregationFn: 'sum' as const };
      if (column.id === 'duration')
        return {
          ...column,
          aggregationFn: 'sum' as const,
          // Durations live in milliseconds; a total is only readable in seconds.
          aggregatedCell: (info) => `${Math.round(Number(info.getValue()) / 1000)}s total`,
        };
      return column;
    });
    return (
      <DataTable
        label='Deployments, grouped by status'
        data={rows}
        columns={groupedColumns}
        rowHeaderColumn='name'
        groupBy={['status']}
        getRowId={(row: Deployment) => row.id}
      />
    );
  },
};
