import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTable, numberCell, statusCell, titleCell } from '../src/index.ts';

interface Row {
  id: string;
  name: string;
  status: string;
  commits: number;
}

const rows: Row[] = [
  { id: 'a', name: 'Apollo', status: 'Ready', commits: 12 },
  { id: 'b', name: 'Comet', status: 'Failed', commits: 3 },
];

const columns = [
  { accessorKey: 'name' as const, header: 'Deployment', cell: titleCell },
  {
    accessorKey: 'status' as const,
    header: 'Status',
    cell: statusCell,
    meta: { tone: (value: unknown) => (value === 'Failed' ? 'danger' : 'success') },
  },
  { accessorKey: 'commits' as const, header: 'Commits', cell: numberCell },
];

describe('DataTable', () => {
  it('renders one row per record and a header per column', () => {
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        rowHeaderColumn='name'
        getRowId={(row: Row) => row.id}
      />,
    );
    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(rows.length + 1);
    expect(screen.getByRole('columnheader', { name: 'Deployment' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Apollo' })).toBeInTheDocument();
  });

  it('tones a pill from the value, not from the column', () => {
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        getRowId={(row: Row) => row.id}
      />,
    );
    const pills = document.querySelectorAll('.rdk-data-table__pill');
    expect([...pills].map((pill) => pill.getAttribute('data-tone'))).toEqual(['success', 'danger']);
  });

  it('shows the empty state instead of a body row', () => {
    render(
      <DataTable
        label='Deployments'
        data={[]}
        columns={columns}
        emptyState='No deployments yet.'
      />,
    );
    expect(screen.getByText('No deployments yet.')).toBeInTheDocument();
  });

  it('renders a selection column when selection is enabled', () => {
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        selectionMode='multiple'
        getRowId={(row: Row) => row.id}
      />,
    );
    const grid = screen.getByRole('grid');
    const firstRow = within(grid).getAllByRole('row')[1]!;
    expect(within(firstRow).getAllByRole('checkbox').length).toBeGreaterThan(0);
  });
});
