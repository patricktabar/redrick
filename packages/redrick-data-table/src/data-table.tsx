import {
  aggregationFn_extent,
  aggregationFn_sum,
  columnGroupingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  coreFeatures,
  createExpandedRowModel,
  createGroupedRowModel,
  createSortedRowModel,
  flexRender,
  rowAggregationFeature,
  rowExpandingFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnDefTemplate,
  type ColumnVisibilityState,
  type ExpandedState,
  type RowData,
  type SortingState,
} from '@tanstack/react-table';
import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Table } from '@patricktabar/redrick-react/table';
import { ScrollArea } from '@patricktabar/redrick-react/scroll-area';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { Button } from '@patricktabar/redrick-react/button';
import { Toolbar } from '@patricktabar/redrick-react/toolbar';
import { IconChevronRight, IconX } from '@patricktabar/redrick-react';
import { TableLayout, Virtualizer, type Key, type Selection, type SortDescriptor } from 'react-aria-components';
import { AddRow, type DataTableAddRowProps } from './add-row.tsx';
import './data-table.css';

export type DataTableSelectionMode = 'none' | 'single' | 'multiple';

/*
 * The React adapter (`useTable`) injects the reactivity binding itself, so the slot is dropped here rather
 * than spread: it is declared optional on `coreFeatures` only because the core is framework-agnostic, and
 * carrying it into our object type would make the emitted declaration depend on a table-core subpath.
 */
const { coreReactivityFeature: _reactivity, ...core } = coreFeatures;

/**
 * The features this table turns on, named once.
 *
 * In v9 a feature is what installs its state slice, its column options and its row-model stage — so this
 * list *is* the engine: sorting (`sorting` + the sorted row model), grouping with the aggregation the group
 * rows read, expanding (`expanded` + the expanded row model), column visibility (`columnVisibility`) and
 * sizing (the `size`/`minSize` a column declares and the width a header reports).
 *
 * Only what the surface uses. No filtering, pagination, pinning or selection: those would be dead weight in
 * every consumer's bundle, and React Aria owns selection here anyway.
 */
const features = tableFeatures({
  ...core,
  rowSortingFeature,
  rowAggregationFeature,
  columnGroupingFeature,
  rowExpandingFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  sortedRowModel: createSortedRowModel(),
  groupedRowModel: createGroupedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  // `sortFn: 'auto'` is the default on every column, and it looks its choice up in this registry: without
  // these three a string or date column would fall back to `basic` (or warn and sort nothing).
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text, datetime: sortFn_datetime },
  // Same contract for `aggregationFn: 'auto'` — numbers sum, dates take their extent.
  aggregationFns: { sum: aggregationFn_sum, extent: aggregationFn_extent },
});

export type DataTableFeatures = typeof features;

/**
 * A column, defined against this table's own feature set.
 *
 * This is the type our `columns` prop takes and the one to import: TanStack's `ColumnDef` now carries the
 * feature set as its first parameter, and pinning that here means a TanStack major cannot change our
 * public contract again — only this alias moves.
 */
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData>;

/**
 * `flexRender` needs a template, and v9 types `header`/`cell` as optional across the column union even
 * though every column has one at runtime (the default column supplies them). One guard keeps the call
 * sites honest without a non-null assertion at each of them.
 */
const render = <TProps extends object>(template: ColumnDefTemplate<TProps> | undefined, props: TProps) =>
  template === undefined ? null : flexRender(template, props);

/** A row as one record: `href` makes the row header a link, `onAction` a button. */
export interface DataTableRowAction<T> {
  href?: (row: T) => string;
  onAction?: (row: T) => void;
}

/**
 * The surface a selection produces. The engine owns the count, the clear and the announcement; the
 * consumer supplies the words. `sum` arrives formatted — the table never adds money.
 */
export interface DataTableSelectionBar<T> {
  summary: (count: number) => ReactNode;
  actions: ReactNode;
  sum?: ReactNode;
  onClear: () => void;
  error?: ReactNode;
  /** The checkbox's accessible name. Without it a checkbox column announces "checkbox", eight times. */
  label: (row: T, index: number) => string;
  /** The bar's own name. Defaults to `${tableLabel} selection`. */
  selectionLabel?: (label: string) => string;
  /** The clear button's name. Defaults to `Clear selection`. */
  clearSelectionLabel?: string;
}

/** Controls that keep their own press: a click on one of these must not travel to the row. */
const NESTED = 'a,button,input,select,textarea,[role="button"],[role="checkbox"],[contenteditable="true"]';

/**
 * True when `next` is a strict narrowing of `previous` — a clear, or a box being unticked. Row-press
 * selection can only widen the set, so this is how the Escape clear and the checkbox both survive the
 * guard that turns row-press selection off under `rowAction`.
 */
const narrows = (next: Selection, previous: Selection | undefined) => {
  if (next === 'all') return false;
  if (previous === 'all') return true;
  const prev = previous ?? new Set<Key>();
  for (const key of next) if (!prev.has(key)) return false;
  return true;
};

export interface DataTableProps<T extends RowData> {
  /** Rows. Everything else is derived from `columns`. */
  data: T[];
  /**
   * Column definitions, typed by this package: `DataTableColumn<T>` is TanStack's `ColumnDef` bound to the
   * feature set below, so a v9 column drops in unchanged. Cell renderers are ordinary React; the surface is
   * ours, the model is TanStack's. Use the helpers exported from this package for the common property types.
   */
  columns: DataTableColumn<T>[];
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
  /**
   * The sentence in the default empty slot. The default is English; a product in another language passes
   * its own instead of passing `emptyState` and losing the sentence.
   */
  emptyLabel?: string;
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
  /**
   * The whole row opens one record. The row header cell becomes the link (or button), so a row has
   * exactly one navigation target; the rest of the row is a pointer target, not a second tab stop.
   * Cells that own a control keep it: pressing the control does not navigate.
   *
   * With `selectionMode`, precedence is declared: `rowAction` turns off row-press selection. The
   * checkbox column stays the only selection affordance, because a row cannot both open and select.
   */
  rowAction?: DataTableRowAction<T>;
  /**
   * The bar a non-empty selection produces: a floating toolbar with the caller's count, sum and
   * actions. It appears with the selection and leaves with it, and it never takes focus on appear.
   */
  selectionBar?: DataTableSelectionBar<T>;
  /**
   * A row created in place: a full-width button under the rows at rest, the caller's editor in the
   * same band while editing. It renders after the table, inside the table's frame, so it does not
   * enter the virtualizer's fixed row height.
   */
  addRow?: DataTableAddRowProps;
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
export function DataTable<T extends RowData>({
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
  emptyLabel,
  stickyFirstColumn = true,
  resizable = false,
  subRow,
  groupBy,
  defaultGroupsExpanded = false,
  virtualized = false,
  maxHeight,
  rowAction,
  selectionBar,
  addRow,
  className,
}: DataTableProps<T>) {
  // A table that passes neither feature keeps React Aria's selection exactly as it was: uncontrolled
  // unless `selectedKeys` arrives. Either feature needs the count and the row-press guard, so those
  // tables hold the selection here and hand it to the grid as controlled state.
  const managed = Boolean(rowAction || selectionBar);
  const [picked, setPicked] = useState<Selection>(() =>
    defaultSelectedKeys === 'all' ? 'all' : new Set(defaultSelectedKeys ?? []),
  );
  // A selection change that came from a checkbox is the only one `rowAction` lets through; a click on
  // the row is a navigation, not a tick.
  const ticked = useRef(false);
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

  const columnVisibility = useMemo<ColumnVisibilityState>(() => {
    const hidden: ColumnVisibilityState = {};
    for (const id of hiddenColumns ?? []) hidden[id] = false;
    return hidden;
  }, [hiddenColumns]);

  /*
   * v9 keeps table state in atoms, so the memoization matters for the same reason it did under v8: a fresh
   * object per render is a state write per render. TanStack compares the slices it is handed, and an
   * identity that changed on every render would notify the store, re-render this component, and produce the
   * next identity. The first pointer event is what surfaced it — the tab hung on click, not on mount.
   */
  const grouping = useMemo(() => groupBy ?? [], [groupBy]);
  const tableState = useMemo(
    () => ({ sorting: activeSorting, columnVisibility, grouping, expanded: groupsExpanded }),
    [activeSorting, columnVisibility, grouping, groupsExpanded],
  );

  const table = useTable({
    features,
    data,
    columns,
    state: tableState,
    onExpandedChange: setGroupsExpanded,
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(activeSorting) : updater;
      if (onSortingChange) onSortingChange(next);
      else setInternalSorting(next);
    },
    getRowId,
  });

  const sortDescriptor: SortDescriptor | undefined = activeSorting[0]
    ? { column: activeSorting[0].id, direction: activeSorting[0].desc ? 'descending' : 'ascending' }
    : undefined;

  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const rows = table.getRowModel().rows;
  // `selectedKeys` stays the caller's when it is controlled; otherwise the local copy is the truth,
  // because the bar and the row-press guard both need a number, and `'all'` has to become one.
  const selection = (selectedKeys ?? (managed ? picked : undefined)) as Selection | undefined;
  const count = selection === 'all' ? rows.length : selection instanceof Set ? selection.size : 0;

  const handleSelectionChange = (keys: Selection) => {
    if (managed) {
      // Precedence, declared: `rowAction` makes the row a navigation, so a press that would widen the
      // selection is dropped. A checkbox press, an untick and the Escape clear still land.
      if (rowAction && !ticked.current && !narrows(keys, selection)) return;
      if (selectedKeys === undefined) setPicked(keys);
    }
    onSelectionChange?.(keys);
  };
  // Which element started the interaction: a checkbox is the one press that may select.
  const markTick = (event: { target: EventTarget | null }) => {
    ticked.current = Boolean((event.target as Element | null)?.closest?.('input[type="checkbox"], label.rdk-checkbox'));
  };
  // React Aria names a selection checkbox after the row header, and `aria-labelledby` beats
  // `aria-label`. `selectionBar.label` is the name this component promises, so the internal reference
  // is dropped as the input mounts — the caller's sentence, not the cell's text, is what is announced.
  const nameCheckbox = (el: HTMLLabelElement | null) => {
    const input = el?.querySelector('input');
    if (input?.hasAttribute('aria-labelledby')) input.removeAttribute('aria-labelledby');
  };

  // A press on a control inside a cell belongs to that control; anywhere else on a row opens it. The
  // link is a real link, so a click on it navigates on its own and only the row's empty space needs
  // forwarding — and that forwarding is a navigation, not a checkbox tick.
  const openRow = (event: MouseEvent<Element>, row: T) => {
    if (!rowAction || (event.target as Element).closest(NESTED)) return;
    const link = (event.currentTarget as Element)
      .closest('[role="row"]')
      ?.querySelector<HTMLAnchorElement>('a.rdk-data-table__row-link[href]');
    // Deferred by a tick: React Aria's press ends by swallowing the click that follows it, and this
    // click would be swallowed too. One macrotask later it is an ordinary click a router can see.
    if (link) setTimeout(() => link.click(), 0);
    else rowAction.onAction?.(row);
  };

  /*
   * React Aria treats a grid as a single tab stop and moves focus out of it on Tab. That is right for a
   * table you arrow through and wrong for one whose rows are links: here the links *are* the tab stops.
   * With `rowAction` the frame walks them itself — the link, then the controls in its row, then the next
   * row — and hands the browser back the keys at either end.
   */
  const tabThrough = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!rowAction || event.key !== 'Tab') return;
    const stops = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])',
      ),
    ];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    const next = at === -1 ? (event.shiftKey ? undefined : stops[0]) : stops[at + (event.shiftKey ? -1 : 1)];
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    next.focus();
  };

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
        defaultSelectedKeys={managed ? undefined : defaultSelectedKeys}
        selectedKeys={managed ? selection : selectedKeys}
        onSelectionChange={managed ? handleSelectionChange : onSelectionChange}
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
              {header.isPlaceholder ? null : render(header.column.columnDef.header, header.getContext())}
              {resizable ? <Table.Resizer /> : null}
            </Table.Column>
          ))}
        </Table.Header>
        <Table.Body
          items={entries}
          renderEmptyState={() => (
          <div className='rdk-data-table__no-rows'>{emptyState ?? emptyLabel ?? 'Nothing here yet.'}</div>
        )}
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
                          {render(cell.column.columnDef.cell, cell.getContext())}
                          <span className='rdk-data-table__group-count'>{row.subRows.length}</span>
                        </span>
                      ) : cell.getIsPlaceholder() ? null : cell.getIsAggregated() ? (
                        // A total is the same kind of number as a cell, so it uses the column's own
                        // formatter; a column that needs something else says so with `aggregatedCell`.
                        (cell.column.columnDef.meta as { format?: (value: unknown) => string } | undefined)?.format ? (
                          (cell.column.columnDef.meta as { format: (value: unknown) => string }).format(cell.getValue())
                        ) : (
                          render(cell.column.columnDef.aggregatedCell ?? cell.column.columnDef.cell, cell.getContext())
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
                    <Checkbox
                      slot='selection'
                      aria-label={selectionBar?.label(row.original, row.index)}
                      ref={selectionBar ? nameCheckbox : undefined}
                    />
                  </Table.Cell>
                ) : null}
                {row.getVisibleCells().map((cell) => {
                  const content = render(cell.column.columnDef.cell, cell.getContext());
                  const open = rowAction && cell.column.id === rowHeaderColumn;
                  const href = open ? rowAction.href?.(row.original) : undefined;
                  return (
                    <Table.Cell
                      key={cell.id}
                      style={{
                        textAlign: (cell.column.columnDef.meta as { align?: 'start' | 'end' } | undefined)?.align,
                      }}
                    >
                      {!rowAction ? (
                        content
                      ) : (
                        /* The press lands on this child, not on the cell: React Aria owns the cell and
                           stops the event there, so the row's own space has to be a target of its own. */
                        <div
                          className='rdk-data-table__cell-hit'
                          onClick={(event) => openRow(event, row.original)}
                        >
                          {!open ? (
                            content
                          ) : href ? (
                            <a
                              href={href}
                              className='rdk-data-table__row-link'
                              onClick={() => rowAction.onAction?.(row.original)}
                            >
                              {content}
                            </a>
                          ) : (
                            <button
                              type='button'
                              className='rdk-data-table__row-link'
                              onClick={() => rowAction.onAction?.(row.original)}
                            >
                              {content}
                            </button>
                          )}
                        </div>
                      )}
                    </Table.Cell>
                  );
                })}
              </Table.Row>
            );
          }}
        </Table.Body>
      </Table.Root>
  );

  const scrollable = !virtualized && maxHeight != null;

  return (
    <>
      <div
        className={className ? `rdk-data-table ${className}` : 'rdk-data-table'}
        data-sticky-first={stickyFirstColumn ? 'true' : undefined}
        data-resizable={resizable ? 'true' : undefined}
        data-virtualized={virtualized ? 'true' : undefined}
        data-scroll={scrollable ? 'y' : undefined}
        data-row-action={rowAction ? 'true' : undefined}
        onPointerDownCapture={managed ? markTick : undefined}
        onKeyDownCapture={
          rowAction || managed
            ? (event) => {
                markTick(event);
                tabThrough(event);
              }
            : undefined
        }
        style={maxHeight ? ({ '--rdk-data-table-max-height': maxHeight } as CSSProperties) : undefined}
      >
        {virtualized ? (
          <Virtualizer
            layout={TableLayout}
            layoutOptions={{ rowHeight: 40, headingHeight: 40 } as never}
          >
            {grid}
          </Virtualizer>
        ) : scrollable ? (
          <ScrollArea
            variant='overlay'
            autoHide='leave'
            orientation='both'
            maxHeight={maxHeight}
            className='rdk-data-table__scroll'
          >
            {grid}
          </ScrollArea>
        ) : resizable ? (
          <Table.ResizableContainer>{grid}</Table.ResizableContainer>
        ) : (
          grid
        )}
        {addRow ? <AddRow {...addRow} /> : null}
      </div>
      {selectionBar && count > 0 ? (
        <div
          className='rdk-data-table__selection'
          role='region'
          aria-label={selectionBar.selectionLabel ? selectionBar.selectionLabel(label) : `${label} selection`}
        >
          <Toolbar.Root floating>
            <span
              className='rdk-data-table__selection-summary'
              aria-live='polite'
            >
              {selectionBar.summary(count)}
            </span>
            {selectionBar.sum ? <span className='rdk-data-table__selection-total'>{selectionBar.sum}</span> : null}
            {selectionBar.error ? (
              <span
                className='rdk-data-table__selection-error'
                role='alert'
              >
                {selectionBar.error}
              </span>
            ) : null}
            {selectionBar.actions}
            <Button
              emphasis='ghost'
              size='sm'
              isIconOnly
              aria-label={selectionBar.clearSelectionLabel ?? 'Clear selection'}
              onPress={() => {
                if (selectedKeys === undefined) setPicked(new Set());
                selectionBar.onClear();
              }}
            >
              <IconX />
            </Button>
          </Toolbar.Root>
        </div>
      ) : null}
    </>
  );
}
