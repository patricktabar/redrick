import { DataTable, codeCell, dateCell, numberCell, personCell, statusCell, titleCell } from '@patricktabar/redrick-data-table';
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
}

const rows: Deployment[] = [
  { id: 'd1', name: 'Apollo · production', status: 'Ready', branch: 'main', owner: { name: 'Ada Lovelace', meta: 'owner' }, deployed: '2026-11-29T09:12:00Z', duration: 41000, commits: 12 },
  { id: 'd2', name: 'Apollo · preview', status: 'Building', branch: 'feat/radius', owner: { name: 'Grace Hopper' }, deployed: '2026-11-30T07:40:00Z', duration: 18000, commits: 4 },
  { id: 'd3', name: 'Comet · production', status: 'Failed', branch: 'hotfix/checkout', owner: { name: 'Emily Adams' }, deployed: '2026-11-28T16:05:00Z', duration: 92000, commits: 2 },
  { id: 'd4', name: 'Comet · staging', status: 'Ready', branch: 'main', owner: { name: 'Danilo Ferreira' }, deployed: '2026-11-27T11:30:00Z', duration: 37000, commits: 9 },
  { id: 'd5', name: 'Docs · preview', status: 'Queued', branch: 'docs/stories', owner: { name: 'Ada Lovelace' }, deployed: '2026-11-30T08:02:00Z', duration: 0, commits: 1 },
];

const toneFor = (status: Deployment['status']) =>
  status === 'Ready' ? 'success' : status === 'Failed' ? 'danger' : status === 'Building' ? 'accent' : 'neutral';

const columns: ColumnDef<Deployment, never>[] = [
  { accessorKey: 'name', header: 'Deployment', cell: titleCell, size: 260 },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: statusCell,
    meta: { tone: 'success' },
    size: 120,
  },
  { accessorKey: 'branch', header: 'Branch', cell: codeCell, size: 180 },
  { accessorKey: 'owner', header: 'Owner', cell: personCell, size: 200 },
  { accessorKey: 'commits', header: 'Commits', cell: numberCell, size: 100 },
  {
    accessorKey: 'duration',
    header: 'Duration',
    cell: numberCell,
    meta: { format: (value: number) => (value ? `${Math.round(value / 1000)}s` : '—') },
    size: 110,
  },
  { accessorKey: 'deployed', header: 'Deployed', cell: dateCell, meta: { dateStyle: 'relative' }, size: 140 },
];

const meta = { title: 'Components/DataTable' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Read-only grid: sticky header, pinned first column, sortable, selectable. */
export const Playground: Story = {
  render: () => (
    <DataTable
      label='Deployments'
      data={rows}
      columns={columns}
      rowHeaderColumn='name'
      selectionMode='multiple'
      getRowId={(row: Deployment) => row.id}
    />
  ),
};

/** Tone is per column, not per row: a status column that changes tone per value maps its own tones. */
export const StatusTones: Story = {
  render: () => (
    <DataTable
      label='Deployments with tone by value'
      data={rows}
      columns={columns.map((column) =>
        column.accessorKey === 'status'
          ? {
              ...column,
              cell: (context: Parameters<typeof statusCell>[0]) => statusCell({ ...context, column: { ...context.column, columnDef: { ...context.column.columnDef, meta: { tone: toneFor(context.getValue() as Deployment['status']) } } } } as never),
            }
          : column,
      )}
      rowHeaderColumn='name'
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
