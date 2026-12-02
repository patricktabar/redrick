import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { useMemo, useState, type ReactNode } from 'react';
import { Table } from '@patricktabar/redrick-react/table';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import type { Key, SortDescriptor } from 'react-aria-components';
import './data-table.css';

export type DataTableSelectionMode = 'none' | 'single' | 'multiple';

export interface DataTableProps<T> {
  /** Rows. Everything else is derived from `columns`. */
  data: T[];
  /**
   * TanStack column definitions. Cell renderers are ordinary React; the surface is ours, the model
   * is TanStack's. Use the helpers exported from this package for the common property types.
   */
  columns: ColumnDef<T, never>[];
  /** Accessible name. Required: a table without one is unusable with a screen reader. */
  label: string;
  /** Stable row id. Defaults to TanStack's index, which breaks selection when the list reorders. */
  getRowId?: (row: T) => string;
  /** Column whose cells act as row headers, so a screen reader announces the row by that cell. */
  rowHeaderColumn?: string;
  selectionMode?: DataTableSelectionMode;
  /** Uncontrolled initial selection. Use `selectedKeys` when the app owns the state. */
  defaultSelectedKeys?: 'all' | Iterable<Key>;
  selectedKeys?: 'all' | Iterable<Key>;
  onSelectionChange?: (keys: 'all' | Set<Key>) => void;
  /** Controlled sort. Leave undefined and the table sorts itself. */
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  /** Columns to hide, by id. */
  hiddenColumns?: string[];
  /** Shown when `data` is empty, replacing the grid body. */
  emptyState?: ReactNode;
  /** Pins the first column while the rest scrolls horizontally, as Notion does. */
  stickyFirstColumn?: boolean;
  /**
   * Drag the edge of a header to resize it. React Aria owns the width while the drag runs — a resize
   * driven by two models is a resize that jumps back on the next render.
   */
  resizable?: boolean;
  className?: string;
}

/**
 * A table whose model is TanStack Table and whose semantics and keyboard behaviour are React Aria's.
 *
 * The split is deliberate: TanStack answers *what is shown* (order, sorting, visibility, sizing),
 * React Aria answers *how it behaves* (grid roles, `aria-sort`, arrow-key navigation, selection
 * interaction). Neither library is allowed to own both, because two sources of truth is exactly how
 * a resize or a sort ends up disagreeing with the model.
 */
export function DataTable<T>({
  data,
  columns,
  label,
  getRowId,
  rowHeaderColumn,
  selectionMode = 'none',
  defaultSelectedKeys,
  selectedKeys,
  onSelectionChange,
  sorting,
  onSortingChange,
  hiddenColumns,
  emptyState,
  stickyFirstColumn = true,
  resizable = false,
  className,
}: DataTableProps<T>) {
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const activeSorting = sorting ?? internalSorting;

  const columnVisibility = useMemo<VisibilityState>(() => {
    const hidden: VisibilityState = {};
    for (const id of hiddenColumns ?? []) hidden[id] = false;
    return hidden;
  }, [hiddenColumns]);

  // TanStack returns functions that React Compiler cannot memoize safely; the compiler skips this
  // component, which is the documented trade-off for headless table state.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: columns as ColumnDef<T, unknown>[],
    state: { sorting: activeSorting, columnVisibility },
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(activeSorting) : updater;
      if (onSortingChange) onSortingChange(next);
      else setInternalSorting(next);
    },
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualSorting: false,
  });

  const sortDescriptor: SortDescriptor | undefined = activeSorting[0]
    ? { column: activeSorting[0].id, direction: activeSorting[0].desc ? 'descending' : 'ascending' }
    : undefined;

  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const rows = table.getRowModel().rows;

  const grid = (
      <Table.Root
        aria-label={label}
        selectionMode={selectionMode}
        defaultSelectedKeys={defaultSelectedKeys}
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        sortDescriptor={sortDescriptor}
        onSortChange={(descriptor) =>
          table.setSorting(
            descriptor ? [{ id: String(descriptor.column), desc: descriptor.direction === 'descending' }] : [],
          )
        }
      >
        <Table.Header>
          {selectionMode !== 'none' ? (
            <Table.Column
              id='__select'
              style={{ inlineSize: 44 }}
            >
              <Checkbox slot='selection' />
            </Table.Column>
          ) : null}
          {headers.map((header) => (
            <Table.Column
              key={header.id}
              id={String(header.column.id)}
              isRowHeader={header.column.id === rowHeaderColumn}
              allowsSorting={header.column.getCanSort()}
              defaultWidth={resizable ? header.column.columnDef.size ?? 150 : undefined}
              minWidth={resizable ? (header.column.columnDef.minSize ?? 80) : undefined}
              style={{
                inlineSize: resizable || header.getSize() === 150 ? undefined : header.getSize(),
                textAlign: (header.column.columnDef.meta as { align?: 'start' | 'end' } | undefined)?.align,
              }}
            >
              {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
              {resizable ? <Table.Resizer /> : null}
            </Table.Column>
          ))}
        </Table.Header>
        <Table.Body
          items={rows as unknown as object[]}
          renderEmptyState={() => <div className='rdk-data-table__no-rows'>{emptyState ?? 'Nothing here yet.'}</div>}
        >
          {(item) => {
            const row = item as (typeof rows)[number];
            return (
              <Table.Row id={row.id}>
                {selectionMode !== 'none' ? (
                  <Table.Cell>
                    <Checkbox slot='selection' />
                  </Table.Cell>
                ) : null}
                {row.getVisibleCells().map((cell) => (
                  <Table.Cell
                    key={cell.id}
                    style={{
                      textAlign: (cell.column.columnDef.meta as { align?: 'start' | 'end' } | undefined)?.align,
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Table.Cell>
                ))}
              </Table.Row>
            );
          }}
        </Table.Body>
      </Table.Root>
  );

  return (
    <div
      className={className ? `rdk-data-table ${className}` : 'rdk-data-table'}
      data-sticky-first={stickyFirstColumn ? 'true' : undefined}
      data-resizable={resizable ? 'true' : undefined}
    >
      {resizable ? <Table.ResizableContainer>{grid}</Table.ResizableContainer> : grid}
    </div>
  );
}
