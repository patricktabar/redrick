import { createContext, forwardRef, useCallback, useContext, useId, useMemo, useState, type ReactNode } from 'react';
import { ListBox as RACListBox, ListBoxItem as RACListBoxItem, type Key } from 'react-aria-components';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconChevronLeft, IconChevronRight } from '../../lib/icons.tsx';
import './transfer-list.css';

export interface TransferItem {
  id: string;
  label: string;
  /** Anything the row should say besides its name: a role, a team, a count. */
  description?: string;
}

export type TransferSide = 'source' | 'target';

export interface TransferValue {
  /** The keys that have been moved to the target panel. */
  targetKeys: string[];
}

export interface TransferListProps {
  /** Every item, in either panel. The split is `targetKeys`. */
  items: TransferItem[];
  targetKeys?: string[];
  defaultTargetKeys?: string[];
  onChange?: (value: TransferValue) => void;
  /** Sorting of the target panel: keeps the order they were moved in, or the order of `items`. */
  targetOrder?: 'moved' | 'source';
  /** Labels for the rail, when the product speaks another language. */
  labels?: {
    moveToTarget?: string;
    moveToSource?: string;
    selectAll?: string;
    clear?: string;
    search?: string;
    emptySource?: string;
    emptyTarget?: string;
    rail?: string;
  };
  id?: string;
  className?: string;
  children?: ReactNode;
}

interface PanelState {
  selected: Set<Key>;
  query: string;
}

interface TransferContextValue {
  items: TransferItem[];
  targetKeys: string[];
  sourceKeys: string[];
  targetSet: Set<string>;
  panel: Record<TransferSide, PanelState>;
  setQuery: (side: TransferSide, query: string) => void;
  setSelected: (side: TransferSide, keys: Key[]) => void;
  moveToTarget: () => void;
  moveToSource: () => void;
  selectAll: (side: TransferSide) => void;
  labels: Required<NonNullable<TransferListProps['labels']>>;
  listId: (side: TransferSide) => string;
}

const DEFAULT_LABELS = {
  moveToTarget: 'Move to the right',
  moveToSource: 'Move to the left',
  selectAll: 'Select all',
  clear: 'Clear selection',
  search: 'Search',
  emptySource: 'Nothing here — everything has been moved',
  emptyTarget: 'Nothing chosen yet — pick on the left',
  rail: 'Move between the panels',
} as const;

const TransferContext = createContext<TransferContextValue | null>(null);

const useTransfer = () => {
  const context = useContext(TransferContext);
  if (!context) throw new Error('TransferList parts must be used inside <TransferList.Root>');
  return context;
};

/**
 * Two panels and a rail. The panels only select; the rail is the only place with verbs, which is what keeps
 * "what happens when I press this" answerable without reading the label twice.
 */
const Root = forwardRef<HTMLDivElement, TransferListProps>(function TransferRoot(
  {
    items,
    targetKeys,
    defaultTargetKeys = [],
    onChange,
    targetOrder = 'moved',
    labels,
    id,
    className,
    children,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const baseId = id ?? `rdk-transfer-${autoId}`;
  const [uncontrolled, setUncontrolled] = useState<string[]>(defaultTargetKeys);
  const moved = targetKeys ?? uncontrolled;

  const [panel, setPanel] = useState<Record<TransferSide, PanelState>>({
    source: { selected: new Set(), query: '' },
    target: { selected: new Set(), query: '' },
  });

  const targetSet = useMemo(() => new Set(moved), [moved]);
  const sourceKeys = useMemo(
    () => items.filter((item) => !targetSet.has(item.id)).map((item) => item.id),
    [items, targetSet],
  );
  const targetKeysOrdered = useMemo(() => {
    if (targetOrder === 'source') return items.filter((item) => targetSet.has(item.id)).map((item) => item.id);
    return moved.filter((key) => items.some((item) => item.id === key));
  }, [items, moved, targetSet, targetOrder]);

  const commit = useCallback(
    (next: string[]) => {
      if (targetKeys === undefined) setUncontrolled(next);
      onChange?.({ targetKeys: next });
    },
    [onChange, targetKeys],
  );

  const moveToTarget = useCallback(() => {
    const incoming = [...panel.source.selected].map(String);
    if (incoming.length === 0) return;
    /* Selecting is a per-panel statement: after a move, the rows on both sides start clean, so the next press of
     * the rail does what the eye expects instead of repeating the previous move. */
    setPanel({ source: { ...panel.source, selected: new Set() }, target: { ...panel.target, selected: new Set() } });
    commit([...moved, ...incoming.filter((key) => !moved.includes(key))]);
  }, [commit, moved, panel.source, panel.target]);

  const moveToSource = useCallback(() => {
    const leaving = new Set([...panel.target.selected].map(String));
    if (leaving.size === 0) return;
    setPanel({ source: { ...panel.source, selected: new Set() }, target: { ...panel.target, selected: new Set() } });
    commit(moved.filter((key) => !leaving.has(key)));
  }, [commit, moved, panel.source, panel.target]);

  const setSelected = useCallback((side: TransferSide, keys: Key[]) => {
    setPanel((current) => ({ ...current, [side]: { ...current[side], selected: new Set(keys) } }));
  }, []);

  const setQuery = useCallback((side: TransferSide, query: string) => {
    setPanel((current) => ({ ...current, [side]: { ...current[side], query } }));
  }, []);

  const selectAll = useCallback(
    (side: TransferSide) => {
      const keys = side === 'source' ? sourceKeys : targetKeysOrdered;
      setPanel((current) => ({ ...current, [side]: { ...current[side], selected: new Set(keys) } }));
    },
    [sourceKeys, targetKeysOrdered],
  );

  return (
    <TransferContext.Provider
      value={{
        items,
        targetKeys: targetKeysOrdered,
        sourceKeys,
        targetSet,
        panel,
        setQuery,
        setSelected,
        moveToTarget,
        moveToSource,
        selectAll,
        labels: { ...DEFAULT_LABELS, ...labels },
        listId: (side) => `${baseId}-${side}`,
      }}
    >
      <div
        ref={ref}
        id={baseId}
        data-rdk-part={markedName('rdk-transfer')}
        className={cx('rdk-transfer', className)}
        {...props}
      >
        {children}
      </div>
    </TransferContext.Provider>
  );
});

const Panel = forwardRef<HTMLDivElement, { side: TransferSide; title: string; className?: string; maxHeight?: string }>(
  function TransferPanel({ side, title, className, maxHeight }, ref) {
    const transfer = useTransfer();
    const keys = side === 'source' ? transfer.sourceKeys : transfer.targetKeys;
    const state = transfer.panel[side];
    const items = transfer.items;

    const visible = useMemo(() => {
      const query = state.query.trim().toLowerCase();
      const list = items.filter((item) =>
        side === 'source' ? !transfer.targetSet.has(item.id) : transfer.targetSet.has(item.id),
      );
      const ordered =
        side === 'target'
          ? keys
              .map((key) => list.find((item) => item.id === key))
              .filter((item): item is TransferItem => Boolean(item))
          : list;
      return query ? ordered.filter((item) => item.label.toLowerCase().includes(query)) : ordered;
    }, [items, keys, side, state.query, transfer.targetSet]);

    const listId = transfer.listId(side);
    const label = `${title} list`;

    return (
      <div
        ref={ref}
        data-rdk-part={markedName('rdk-transfer__panel')}
        className={cx('rdk-transfer__panel', className)}
        data-side={side}
      >
        <div {...part('rdk-transfer__top')}>
          <div {...part('rdk-transfer__head')}>
            <span {...part('rdk-transfer__title')}>{title}</span>
            <span {...part('rdk-transfer__count')}>{keys.length}</span>
          </div>
          <PanelSearch side={side} />
        </div>
        <RACListBox
          id={listId}
          aria-label={label}
          aria-describedby={`${listId}-count`}
          selectionMode='multiple'
          selectionBehavior='toggle'
          selectedKeys={state.selected}
          onSelectionChange={(next) => transfer.setSelected(side, [...next])}
          {...part('rdk-transfer__list')}
          style={maxHeight ? { maxHeight } : undefined}
          renderEmptyState={() => (
            <p {...part('rdk-transfer__empty')}>
              {side === 'source' ? transfer.labels.emptySource : transfer.labels.emptyTarget}
            </p>
          )}
        >
          {visible.map((item) => (
            <RACListBoxItem
              key={item.id}
              id={item.id}
              textValue={item.label}
              {...part('rdk-transfer__item')}
            >
              <span
                {...part('rdk-transfer__dot')}
                aria-hidden='true'
              />
              <span {...part('rdk-transfer__label')}>{item.label}</span>
              {item.description ? <span {...part('rdk-transfer__description')}>{item.description}</span> : null}
              <span
                {...part('rdk-transfer__tick')}
                aria-hidden='true'
              >
                ✓
              </span>
            </RACListBoxItem>
          ))}
        </RACListBox>
        <div {...part('rdk-transfer__foot')}>
          <span id={`${listId}-count`}>
            {visible.length === keys.length ? `${keys.length} ` : `${visible.length} of ${keys.length} `}
            {side === 'source' ? 'available' : 'chosen'}
          </span>
          <button
            type='button'
            {...part('rdk-transfer__select-all')}
            data-rdk-focus='control'
            onClick={() => transfer.selectAll(side)}
            disabled={keys.length === 0}
          >
            {transfer.labels.selectAll}
          </button>
        </div>
      </div>
    );
  },
);

function PanelSearch({ side }: { side: TransferSide }) {
  const transfer = useTransfer();
  const searchRef = useId();

  return (
    <div {...part('rdk-transfer__search')}>
      <label
        htmlFor={searchRef}
        {...part('rdk-transfer__search-label')}
      >
        {transfer.labels.search}
      </label>
      <input
        id={searchRef}
        type='search'
        {...part('rdk-transfer__search-input')}
        data-rdk-focus='control'
        placeholder={transfer.labels.search}
        aria-label={transfer.labels.search}
        value={transfer.panel[side].query}
        onChange={(event) => transfer.setQuery(side, event.target.value)}
      />
    </div>
  );
}

/**
 * The rail: one object with two segments, not four floating buttons. Each side is disabled when it has nothing to
 * move, and its accessible name carries the count — "Move 3 selected to Assigned" says what "Move" does not.
 */
const Rail = forwardRef<HTMLDivElement, { className?: string; toTargetLabel?: string; toSourceLabel?: string }>(
  function TransferRail({ className, toTargetLabel, toSourceLabel }, ref) {
    const transfer = useTransfer();
    const toTarget = transfer.panel.source.selected.size;
    const toSource = transfer.panel.target.selected.size;

    return (
      <div
        ref={ref}
        data-rdk-part={markedName('rdk-transfer__rail')}
        className={cx('rdk-transfer__rail', className)}
        role='group'
        aria-label={transfer.labels.rail}
      >
        <button
          type='button'
          {...part('rdk-transfer__segment')}
          data-rdk-focus='control'
          disabled={toTarget === 0}
          aria-label={`${toTargetLabel ?? transfer.labels.moveToTarget}${toTarget ? ` (${toTarget} selected)` : ''}`}
          onClick={transfer.moveToTarget}
        >
          <IconChevronRight />
        </button>
        <button
          type='button'
          {...part('rdk-transfer__segment')}
          data-rdk-focus='control'
          disabled={toSource === 0}
          aria-label={`${toSourceLabel ?? transfer.labels.moveToSource}${toSource ? ` (${toSource} selected)` : ''}`}
          onClick={transfer.moveToSource}
        >
          <IconChevronLeft />
        </button>
      </div>
    );
  },
);

export const TransferList = Object.assign(Root, { Panel, Rail });
Root.displayName = 'TransferList';
Panel.displayName = 'TransferList.Panel';
Rail.displayName = 'TransferList.Rail';
