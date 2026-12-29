import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Table } from '../src/components/table/table.tsx';

const rows = [
  { id: '1', name: 'Apollo', status: 'Active' },
  { id: '2', name: 'Borealis', status: 'Paused' },
];

const renderTable = () =>
  render(
    <Table.Root aria-label='Projects'>
      <Table.Header>
        <Table.Column isRowHeader>Name</Table.Column>
        <Table.Column>Status</Table.Column>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row
            key={row.id}
            id={row.id}
          >
            <Table.Cell>{row.name}</Table.Cell>
            <Table.Cell>{row.status}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>,
  );

describe('Table', () => {
  it('renders a labelled table with a header row', () => {
    renderTable();
    expect(screen.getByRole('grid', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
  });

  it('renders one row per record with row headers', () => {
    renderTable();
    expect(screen.getAllByRole('row')).toHaveLength(3); // header + 2
    expect(screen.getByRole('rowheader', { name: 'Apollo' })).toBeInTheDocument();
  });

  it('renders cell values', () => {
    renderTable();
    expect(screen.getByText('Borealis')).toBeInTheDocument();
    expect(screen.getByText('Paused')).toBeInTheDocument();
  });
});

describe('Table scroll container', () => {
  it('wraps the table so a narrow page scrolls the table, not the document', () => {
    const { container } = renderTable();
    const scroll = container.querySelector('.rdk-table__scroll');
    expect(scroll).not.toBeNull();
    expect(scroll?.querySelector('table.rdk-table')).not.toBeNull();
  });
});


describe('Table with a bounded height', () => {
  it('scrolls in an overlay area and flags the header to stick', () => {
    const { container } = render(
      <Table.Root
        aria-label='Projects'
        maxHeight='240px'
      >
        <Table.Header>
          <Table.Column isRowHeader>Name</Table.Column>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row
              key={row.id}
              id={row.id}
            >
              <Table.Cell>{row.name}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>,
    );
    const scroll = container.querySelector('.rdk-table__scroll');
    expect(scroll).toHaveAttribute('data-rdk-part', 'table__scroll');
    expect(scroll).toHaveAttribute('data-scroll', 'y');
    expect(scroll).toHaveClass('rdk-scroll-area--overlay');
    expect((scroll as HTMLElement).style.maxHeight).toBe('240px');
  });
});
