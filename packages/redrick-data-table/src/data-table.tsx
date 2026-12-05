import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getGroupedRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ExpandedState,
  type SortingState,
  type VisibilityState,
} from '@tanstack/react-table';
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Table } from '@patricktabar/redrick-react/table';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { Button } from '@patricktabar/redrick-react/button';
import { IconChevronRight } from '@patricktabar/redrick-react';
import { TableLayout, Virtualizer, type Key, type SortDescriptor } from 'react-aria-components';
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
  /**
   * The detail panel for a row. Providing it adds an expander column; the panel renders as a row of its
   * own spanning every column, so it sits under the row it belongs to without a second table.
   */
  subRow?: (row: T) => ReactNode;
  /**
   * Group rows by these column ids, in order. A group is a row of its own: it opens, it counts, and the
   * columns that declare an `aggregationFn` show a total instead of a value.
   */
  groupBy?: string[];
  /** Open every group on first render. Closed by default: a grouped table that arrives expanded is a list. */
  defaultGroupsExpanded?: boolean;
  /**
   * Only render the rows in view. React Aria's table layout measures and recycles them, so ten thousand
   * rows cost the same as twenty. The table needs a height to scroll in — `maxHeight` sets it.
   */
  virtualized?: boolean;
  /** Scroll height when `virtualized`. Default 24rem. */
  maxHeight?: string;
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
  subRow,
  groupBy,
  defaultGroupsExpanded = false,
  virtualized = false,
  maxHeight,
  className,
}: DataTableProps<T>) {
  const [groupsExpanded, setGroupsExpanded] = useState<ExpandedState>(defaultGroupsExpanded ? true : {});
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const expandable = Boolean(subRow) || Boolean(groupBy?.length);
  const toggleRow = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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
  /*
   * TanStack memoizes its row model against the identity of `state` and of the arrays inside it. A
   * fresh object literal per render (and `groupBy ?? []`) made every render look like a state change:
   * the row model was rebuilt, the collection saw new items, the update notified React, and the table
   * re-rendered itself forever. The first pointer event is what started it, which is why the tab hung
   * on click rather than on mount.
   */
  const grouping = useMemo(() => groupBy ?? [], [groupBy]);
  const tableState = useMemo(
    () => ({ sorting: activeSorting, columnVisibility, grouping, expanded: groupsExpanded }),
    [activeSorting, columnVisibility, grouping, groupsExpanded],
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: columns as ColumnDef<T, unknown>[],
    state: tableState,
    onExpandedChange: setGroupsExpanded,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(activeSorting) : updater;
      if (onSortingChange) onSortingChange(next);
      else setInternalSorting(next);
    },
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getGroupedRowModel: getGroupedRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    manualSorting: false,
  });

  const sortDescriptor: SortDescriptor | undefined = activeSorting[0]
    ? { column: activeSorting[0].id, direction: activeSorting[0].desc ? 'descending' : 'ascending' }
    : undefined;

  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const rows = table.getRowModel().rows;
  // A detail panel is a body row, so the collection has to see it as one: an array of entries, not rows.
  // Memoized for the same reason as `tableState`: the collection keys itself on this array's identity.
  const entries = useMemo(
    () =>
      rows.flatMap((row) =>
        expanded.has(row.id)
          ? [{ kind: 'row' as const, row }, { kind: 'detail' as const, row }]
          : [{ kind: 'row' as const, row }],
      ),
    [rows, expanded],
  );
  const visibleCount = rows[0]?.getVisibleCells().length ?? headers.length;
  const columnSpan = (selectionMode !== 'none' ? 1 : 0) + (expandable ? 1 : 0) + visibleCount;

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
          {expandable ? (
            <Table.Column
              id='__expand'
              style={{ inlineSize: 40 }}
            >
              {''}
            </Table.Column>
          ) : null}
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
          items={entries}
          renderEmptyState={() => <div className='rdk-data-table__no-rows'>{emptyState ?? 'Nothing here yet.'}</div>}
        >
          {(item) => {
            const entry = item as (typeof entries)[number];
            const row = entry.row;
            if (row.getIsGrouped()) {
              return (
                <Table.Row
                  id={row.id}
                  className='rdk-data-table__group-row'
                >
                  {expandable ? (
                    <Table.Cell>
                      <Button
                        emphasis='ghost'
                        size='sm'
                        aria-expanded={row.getIsExpanded()}
                        aria-label={row.getIsExpanded() ? 'Collapse group' : 'Expand group'}
                        className='rdk-data-table__expander'
                        onPress={row.getToggleExpandedHandler()}
                      >
                        <IconChevronRight />
                      </Button>
                    </Table.Cell>
                  ) : null}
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
                      {cell.getIsGrouped() ? (
                        <span className='rdk-data-table__group-label'>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          <span className='rdk-data-table__group-count'>{row.subRows.length}</span>
                        </span>
                      ) : cell.getIsPlaceholder() ? null : cell.getIsAggregated() ? (
                        // A total is the same kind of number as a cell, so it uses the column's own
                        // formatter; a column that needs something else says so with `aggregatedCell`.
                        (cell.column.columnDef.meta as { format?: (value: unknown) => string } | undefined)?.format ? (
                          (cell.column.columnDef.meta as { format: (value: unknown) => string }).format(cell.getValue())
                        ) : (
                          flexRender(
                            cell.column.columnDef.aggregatedCell ?? cell.column.columnDef.cell,
                            cell.getContext(),
                          )
                        )
                      ) : null}
                    </Table.Cell>
                  ))}
                </Table.Row>
              );
            }
            if (entry.kind === 'detail') {
              return (
                <Table.Row id={`${row.id}__detail`}>
                  <Table.Cell colSpan={columnSpan}>
                    <div className='rdk-data-table__detail'>{subRow?.(row.original)}</div>
                  </Table.Cell>
                </Table.Row>
              );
            }
            return (
              <Table.Row id={row.id}>
                {expandable ? (
                  <Table.Cell>
                    <Button
                      emphasis='ghost'
                      size='sm'
                      aria-expanded={expanded.has(row.id)}
                      aria-label={expanded.has(row.id) ? 'Collapse row' : 'Expand row'}
                      className='rdk-data-table__expander'
                      onPress={() => toggleRow(row.id)}
                    >
                      <IconChevronRight />
                    </Button>
                  </Table.Cell>
                ) : null}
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
      data-virtualized={virtualized ? 'true' : undefined}
      style={virtualized && maxHeight ? ({ '--rdk-data-table-max-height': maxHeight } as CSSProperties) : undefined}
    >
      {virtualized ? (
        <Virtualizer
          layout={TableLayout}
          layoutOptions={{ rowHeight: 40, headingHeight: 40 } as never}
        >
          {grid}
        </Virtualizer>
      ) : resizable ? (
        <Table.ResizableContainer>{grid}</Table.ResizableContainer>
      ) : (
        grid
      )}
    </div>
  );
}
