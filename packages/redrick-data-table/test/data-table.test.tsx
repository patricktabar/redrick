import { fireEvent, render, screen, within } from '@testing-library/react';
import type { ColumnDef } from '@tanstack/react-table';
import { describe, expect, it, vi } from 'vitest';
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

  it('renders today\u2019s table when neither feature is passed', () => {
    const { container } = render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        rowHeaderColumn='name'
        getRowId={(row: Row) => row.id}
      />,
    );
    expect(container.querySelector('.rdk-data-table__selection')).toBeNull();
    expect(container.querySelector('.rdk-data-table[data-row-action]')).toBeNull();
    expect(container.querySelector('.rdk-data-table__row-link')).toBeNull();
    expect(container.querySelector('.rdk-data-table')!.children).toHaveLength(1);
  });

  it('makes the row header the one link, and only where the row header is', () => {
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        rowHeaderColumn='name'
        rowAction={{ href: (row: Row) => `/deployments/${row.id}` }}
        getRowId={(row: Row) => row.id}
      />,
    );
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(rows.length);
    expect(links[0]).toHaveAttribute('href', '/deployments/a');
    expect(within(screen.getByRole('rowheader', { name: 'Apollo' })).getByRole('link')).toBe(links[0]);
  });

  it('opens the row from a plain area once, and never from a control inside it', () => {
    const onAction = vi.fn();
    const onEdit = vi.fn();
    const actionsColumn: ColumnDef<Row, never> = {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <button
          type='button'
          onClick={() => onEdit((row.original as Row).id)}
        >
          Edit
        </button>
      ),
    };
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={[...columns, actionsColumn] as typeof columns}
        rowHeaderColumn='name'
        rowAction={{ onAction }}
        getRowId={(row: Row) => row.id}
      />,
    );

    fireEvent.click(screen.getAllByText('Ready')[0]!);
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith(rows[0]);

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]!);
    expect(onEdit).toHaveBeenCalledWith('a');
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('shows the selection bar with the count and clears it', () => {
    const onClear = vi.fn();
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        selectionMode='multiple'
        rowHeaderColumn='name'
        selectionBar={{
          summary: (count) => `${count} selected`,
          actions: <button type='button'>Archive</button>,
          onClear,
          label: (row: Row) => `Select ${row.name}`,
        }}
        getRowId={(row: Row) => row.id}
      />,
    );

    expect(screen.queryByRole('region', { name: 'Deployments selection' })).toBeNull();

    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Apollo' }));
    const bar = screen.getByRole('region', { name: 'Deployments selection' });
    expect(within(bar).getByText('1 selected')).toBeInTheDocument();
    expect(within(bar).getByRole('button', { name: 'Archive' })).toBeInTheDocument();

    fireEvent.click(within(bar).getByRole('button', { name: 'Clear selection' }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('region', { name: 'Deployments selection' })).toBeNull();
  });

  it('keeps the selection and reports a failed action in the bar', () => {
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        selectionMode='multiple'
        rowHeaderColumn='name'
        defaultSelectedKeys={['a', 'b']}
        selectionBar={{
          summary: (count) => `${count} selected`,
          actions: null,
          error: 'Archive failed. Nothing was deleted.',
          onClear: () => {},
          label: (row: Row) => `Select ${row.name}`,
        }}
        getRowId={(row: Row) => row.id}
      />,
    );
    const bar = screen.getByRole('region', { name: 'Deployments selection' });
    expect(within(bar).getByText('2 selected')).toBeInTheDocument();
    expect(within(bar).getByRole('alert')).toHaveTextContent('Archive failed');
    expect(screen.getByRole('checkbox', { name: 'Select Apollo' })).toBeChecked();
  });

  it('lets the header checkbox report mixed', () => {
    render(
      <DataTable
        label='Deployments'
        data={rows}
        columns={columns}
        selectionMode='multiple'
        rowHeaderColumn='name'
        selectionBar={{
          summary: (count) => `${count} selected`,
          actions: null,
          onClear: () => {},
          label: (row: Row) => `Select ${row.name}`,
        }}
        getRowId={(row: Row) => row.id}
      />,
    );
    const header = screen.getByRole('checkbox', { name: /select all/i });
    fireEvent.click(header);
    expect(header).toBeChecked();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Comet' }));
    // React Aria reports the third state on the native input (`indeterminate`), which is what assistive
    // tech announces as "mixed". There is no second header checkbox: this one is React Aria's.
    expect(header).toBePartiallyChecked();
  });
});
