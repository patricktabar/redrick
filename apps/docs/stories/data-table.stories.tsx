import { Button } from '@patricktabar/redrick-react/button';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { useState, type ReactNode } from 'react';
import {
  DataTable,
  codeCell,
  dateCell,
  numberCell,
  personCell,
  statusCell,
  titleCell,
  type CellTone,
  type DataTableColumn,
} from '@patricktabar/redrick-data-table';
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

const columns: DataTableColumn<Deployment>[] = [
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

const meta = { title: 'Collections/DataTable' } satisfies Meta;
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
  render: () => (
    <DataTable
      label='Deployments, grouped by status'
      data={rows}
      columns={columns}
      rowHeaderColumn='name'
      groupBy={['status']}
      getRowId={(row: Deployment) => row.id}
    />
  ),
};

/** Five thousand rows, twenty in the DOM: the table recycles rows as you scroll. */
const hugeRows: Deployment[] = Array.from({ length: 5000 }, (_, index) => deployment(index));

export const Virtualized: Story = {
  render: () => (
    <DataTable
      label='Deployments, five thousand rows'
      data={hugeRows}
      columns={columns}
      rowHeaderColumn='name'
      virtualized
      maxHeight='22rem'
      getRowId={(row: Deployment) => row.id}
    />
  ),
};

/** The row opens a record: the title is the link, the rest of the band is the pointer, and a cell's own controls keep their press. */
const RowActionStory = () => {
  const [opened, setOpened] = useState<string[]>([]);
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', maxInlineSize: '72rem' }}>
      <span
        aria-live='polite'
        style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}
      >
        {opened.length ? `Opened: ${opened.join(', ')}` : 'No row opened yet.'}
      </span>
      <DataTable
        label='Deployments you can open'
        data={rows}
        columns={[
          ...columns,
          {
            id: 'quick',
            header: 'Quick',
            size: 220,
            cell: ({ row }) => (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--rdk-space-100)' }}>
                <Button
                  size='sm'
                  emphasis='outline'
                  onPress={() => setOpened((previous) => [...previous, `promote ${row.original.name}`])}
                >
                  Promote
                </Button>
                <select
                  aria-label={`Region for ${row.original.name}`}
                  defaultValue='fra1'
                  style={{
                    padding: '2px var(--rdk-space-100)',
                    border: '1px solid var(--rdk-color-border-default)',
                    borderRadius: 'var(--rdk-radius-control)',
                    background: 'var(--rdk-color-bg-surface)',
                    color: 'var(--rdk-color-fg-default)',
                    font: 'inherit',
                  }}
                >
                  <option>fra1</option>
                  <option>iad1</option>
                  <option>sfo1</option>
                </select>
              </span>
            ),
          },
        ]}
        rowHeaderColumn='name'
        rowAction={{ onAction: (row: Deployment) => setOpened((previous) => [...previous, row.id]) }}
        getRowId={(row: Deployment) => row.id}
      />
    </div>
  );
};

export const RowAction: Story = {
  render: () => <RowActionStory />,
};

/**
 * Both at once: the row still opens, and the checkbox column stays the only way to select. A press on
 * the row never ticks a box — the precedence is declared, not left to whichever handler ran first.
 */
export const RowActionWithSelection: Story = {
  render: () => (
    <div style={{ maxInlineSize: '72rem' }}>
      <DataTable
        {...base}
        rowAction={{ href: (row: Deployment) => `#${row.id}` }}
        selectionMode='multiple'
        defaultSelectedKeys={['d2']}
        getRowId={(row: Deployment) => row.id}
      />
    </div>
  ),
};

/** Select a few rows: the bar arrives with the count, carries the caller's sum and actions, and leaves with the selection. */
const SelectionBarStory = () => {
  const [error, setError] = useState<string | null>(null);
  return (
    <div style={{ maxInlineSize: '72rem' }}>
      <DataTable
        {...base}
        selectionMode='multiple'
        getRowId={(row: Deployment) => row.id}
        selectionBar={{
          summary: (count) => `${count} selected`,
          sum: '2.4 GB of build logs',
          actions: (
            <>
              <Button
                size='sm'
                emphasis='outline'
                onPress={() => setError('Archive failed. Nothing was changed — the selection is still here.')}
              >
                Archive
              </Button>
              <Button
                size='sm'
                onPress={() => setError(null)}
              >
                Promote
              </Button>
            </>
          ),
          error,
          onClear: () => setError(null),
          label: (row) => `Select ${row.name} (${row.status})`,
        }}
      />
    </div>
  );
};

export const SelectionBar: Story = {
  render: () => <SelectionBarStory />,
};

/**
 * A row created in place. The slot is one band: a full-width button at rest, the caller's editor in
 * the same place while it is open. The confirm refuses a duplicate on purpose — type “Apollo · production” to see
 * the error stay in the slot with the focus still in the row: the existing row is “Apollo · production”.
 */
function AddRowDemo() {
  const [items, setItems] = useState<Deployment[]>(rows);
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [error, setError] = useState<ReactNode>(undefined);

  const closeError = () => setError(undefined);

  return (
    <div style={{ maxInlineSize: '68rem' }}>
      <DataTable
        label='Deployments, with a row being created'
        data={items}
        columns={columns}
        rowHeaderColumn='name'
        getRowId={(row: Deployment) => row.id}
        addRow={{
          label: 'New deployment',
          error,
          onConfirm: async () => {
            const next = name.trim();
            if (!next) {
              setError('Name the deployment before creating it.');
              return false;
            }
            if (items.some((item) => item.name.toLowerCase() === next.toLowerCase())) {
              setError(`A deployment named “${next}” already exists. Pick another name.`);
              return false;
            }
            await new Promise((resolve) => setTimeout(resolve, 400));
            setItems((current) => [
              {
                id: `new-${current.length}`,
                name: next,
                status: 'Queued',
                branch: branch.trim() || 'main',
                owner: { name: 'Ada Lovelace' },
                deployed: new Date().toISOString(),
                duration: 0,
                commits: 0,
                region: 'fra1',
              },
              ...current,
            ]);
            setName('');
            setBranch('');
            setError(undefined);
          },
          renderEditor: ({ cancel, pending }) => (
            <div style={{ display: 'grid', gap: 'var(--rdk-space-150)' }}>
              <div
                style={{
                  display: 'grid',
                  gap: 'var(--rdk-space-150)',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))',
                }}
              >
                <TextField.Root
                  value={name}
                  onChange={(value) => {
                    setName(value);
                    closeError();
                  }}
                  isDisabled={pending}
                >
                  <TextField.Label>Name</TextField.Label>
                  <TextField.Control placeholder='apollo · production' />
                </TextField.Root>
                <TextField.Root
                  value={branch}
                  onChange={setBranch}
                  isDisabled={pending}
                >
                  <TextField.Label>Branch</TextField.Label>
                  <TextField.Control placeholder='feat/checkout' />
                </TextField.Root>
              </div>
              <div style={{ display: 'flex', gap: 'var(--rdk-space-100)' }}>
                <Button
                  type='submit'
                  size='sm'
                  isPending={pending}
                  isDisabled={pending}
                >
                  Create deployment
                </Button>
                <Button
                  type='button'
                  size='sm'
                  emphasis='outline'
                  onPress={cancel}
                  isDisabled={pending}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ),
        }}
      />
    </div>
  );
}

/** The creation slot at rest; press the button, or Tab to it and press Enter. */
export const AddRow: Story = {
  render: () => <AddRowDemo />,
};

/**
 * The slot beside a single filled row, which is the comparison the treatment is judged on. The filled
 * row is a 40px line of data; the slot under it is a dashed box in the accent wash, 4px inside the
 * frame, centred behind a leading `+` — the family's only dashed rule, and the reason «Aggiungi riga»
 * reads as a target rather than as the table's last line.
 */
function AddRowBesideAFilledRow() {
  return (
    <div style={{ maxInlineSize: '52rem' }}>
      <DataTable
        label='One deployment, with a row being created under it'
        data={rows.slice(0, 1)}
        columns={columns}
        rowHeaderColumn='name'
        getRowId={(row: Deployment) => row.id}
        addRow={{
          label: 'New deployment',
          onConfirm: () => {},
          renderEditor: ({ cancel }) => (
            <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--rdk-space-100)' }}>
              <TextField.Root>
                <TextField.Label>Name</TextField.Label>
                <TextField.Control placeholder='apollo · production' />
              </TextField.Root>
              <Button
                type='submit'
                size='sm'
              >
                Create
              </Button>
              <Button
                type='button'
                size='sm'
                emphasis='outline'
                onPress={cancel}
              >
                Cancel
              </Button>
            </div>
          ),
        }}
      />
    </div>
  );
}

export const AddRowBesideAFilledRowStory: Story = {
  name: 'AddRow, beside a filled row',
  render: () => <AddRowBesideAFilledRow />,
};

/** The site's card: the component alone, sized for the card stage — no page, no notes, nothing to crop. */
export const Card: Story = {
  render: () => (
    <div style={{ inlineSize: 360 }}>
      <DataTable {...base} data={rows.slice(0, 3)} />
    </div>
  ),
};
