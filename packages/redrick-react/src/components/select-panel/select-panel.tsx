import {
  Button as RACButton,
  Header as RACHeader,
  ListBox as RACListBox,
  ListBoxItem as RACListBoxItem,
  ListBoxSection as RACListBoxSection,
  Popover as RACPopover,
  type Key,
} from 'react-aria-components';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconChevronDown, IconSearch } from '../../lib/icons.tsx';
import type { ControlSize } from '../../lib/types.ts';
import { claimExclusivePopover } from '../../lib/exclusive-popover.ts';
import '../popover/popover.css';
import './select-panel.css';

export interface SelectPanelItem {
  id: string;
  label: string;
  description?: string;
  /** Section heading; ungrouped items render without a heading, in item order. */
  group?: string;
  /** Decorative leading node: a status dot, an icon, an avatar. */
  leading?: ReactNode;
  /** Trailing meta: "Recent", a count. */
  meta?: ReactNode;
  /** Extra searchable text that is not shown. */
  keywords?: string;
}

interface SelectPanelContextValue {
  fieldId: string;
  labelId: string;
  listId: string;
  searchId: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  listRef: React.RefObject<HTMLDivElement | null>;
  registerTrigger: (node: HTMLButtonElement | null) => void;
  registerList: (node: HTMLDivElement | null) => void;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  selectedKeys: Key[];
  setSelectedKeys: (keys: Key[]) => void;
  selectionMode: 'single' | 'multiple';
  showSelected: boolean;
  query: string;
  setQuery: (value: string) => void;
  items: SelectPanelItem[];
  filtered: SelectPanelItem[];
  labels: { selected?: string; empty?: string };
  placeholder?: ReactNode;
  isDisabled?: boolean;
}

const SelectPanelContext = createContext<SelectPanelContextValue | null>(null);
export const useSelectPanel = () => useContext(SelectPanelContext);

export interface SelectPanelRootProps {
  items: SelectPanelItem[];
  selectionMode?: 'single' | 'multiple';
  selectedKeys?: Iterable<Key>;
  defaultSelectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (value: string) => void;
  /** Pin a Selected section above the grouped results. */
  showSelected?: boolean;
  placeholder?: ReactNode;
  labels?: { selected?: string; empty?: string };
  isDisabled?: boolean;
  size?: ControlSize;
  id?: string;
  className?: string;
  children?: ReactNode;
}

const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export const SelectPanelRoot = forwardRef<HTMLDivElement, SelectPanelRootProps>(function SelectPanelRoot(
  {
    items,
    selectionMode = 'single',
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    isOpen: openProp,
    defaultOpen = false,
    onOpenChange,
    query: queryProp,
    defaultQuery = '',
    onQueryChange,
    showSelected = false,
    placeholder = 'Select…',
    labels = {},
    isDisabled,
    size = 'md',
    id,
    className,
    children,
  },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? `rdk-select-panel-${autoId}`;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [uncontrolledKeys, setUncontrolledKeys] = useState<Key[]>(() => [...(defaultSelectedKeys ?? [])]);
  const [uncontrolledQuery, setUncontrolledQuery] = useState(defaultQuery);
  const isOpen = openProp ?? uncontrolledOpen;
  const selected = selectedKeys ? [...selectedKeys] : uncontrolledKeys;
  const query = queryProp ?? uncontrolledQuery;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const registerTrigger = useCallback((node: HTMLButtonElement | null) => {
    triggerRef.current = node;
  }, []);
  const registerList = useCallback((node: HTMLDivElement | null) => {
    listRef.current = node;
  }, []);

  const setOpen = (open: boolean) => {
    if (openProp === undefined) setUncontrolledOpen(open);
    onOpenChange?.(open);
  };
  const setSelectedKeys = (keys: Key[]) => {
    if (!selectedKeys) setUncontrolledKeys(keys);
    onSelectionChange?.(new Set(keys));
  };
  const setQuery = (value: string) => {
    if (queryProp === undefined) setUncontrolledQuery(value);
    onQueryChange?.(value);
  };

  useEffect(() => {
    if (!isOpen) return;
    const entry = { close: () => setOpen(false) };
    const release = claimExclusivePopover(entry);
    const popoverOf = () => listRef.current?.closest('[data-rdk-part="select-panel__popover"]');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      if (popoverOf()?.contains(target)) return;
      setOpen(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      if (popoverOf()?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('focusin', onFocusIn);
      release();
    };
    // setOpen is stable enough: it only reads props/state from this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const filtered = useMemo(() => {
    const needle = fold(query.trim());
    if (!needle) return items;
    return items.filter((item) =>
      fold([item.label, item.description ?? '', item.keywords ?? ''].join(' ')).includes(needle),
    );
  }, [items, query]);

  return (
    <SelectPanelContext.Provider
      value={{
        fieldId,
        labelId: `${fieldId}-label`,
        listId: `${fieldId}-list`,
        searchId: `${fieldId}-search`,
        triggerRef,
        listRef,
        registerTrigger,
        registerList,
        isOpen,
        setOpen,
        selectedKeys: selected,
        setSelectedKeys,
        selectionMode,
        showSelected,
        query,
        setQuery,
        items,
        filtered,
        labels,
        placeholder,
        isDisabled,
      }}
    >
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        data-rdk-part={markedName('rdk-select-panel')}
        className={cx('rdk-select-panel', className)}
        data-size={size}
        data-open={isOpen ? '' : undefined}
        data-disabled={isDisabled ? '' : undefined}
      >
        {children}
      </div>
    </SelectPanelContext.Provider>
  );
});

export const SelectPanelLabel = forwardRef<HTMLLabelElement, { className?: string; children?: ReactNode }>(
  function SelectPanelLabel({ className, children, ...props }, ref) {
    const panel = useSelectPanel();
    if (!panel) return null;
    return (
      <label
        ref={ref}
        id={panel.labelId}
        htmlFor={panel.fieldId}
        data-rdk-part={markedName('rdk-select-panel__label')}
        className={cx('rdk-select-panel__label', 'rdk-label--md', className)}
        {...props}
      >
        {children}
      </label>
    );
  },
);

export const SelectPanelTrigger = forwardRef<HTMLButtonElement, { className?: string; children?: ReactNode }>(
  function SelectPanelTrigger({ className, children, ...props }, ref) {
    const panel = useSelectPanel();
    if (!panel) return null;
    const chosen = panel.items.filter((item) => panel.selectedKeys.includes(item.id));
    const summary =
      children ??
      (panel.selectionMode === 'single'
        ? (chosen[0]?.label ?? panel.placeholder)
        : chosen.length > 0
          ? `${chosen.length} selected`
          : panel.placeholder);
    const empty = chosen.length === 0 && children === undefined;
    return (
      <RACButton
        ref={(node: HTMLButtonElement | null) => {
          panel.registerTrigger(node);
          if (typeof ref === 'function') ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
        }}
        id={panel.fieldId}
        type='button'
        isDisabled={panel.isDisabled}
        aria-haspopup='dialog'
        aria-expanded={panel.isOpen}
        aria-labelledby={panel.labelId}
        aria-controls={panel.isOpen ? panel.listId : undefined}
        data-rdk-sheen='true'
        data-rdk-part={markedName('rdk-select-panel__trigger')}
        data-rdk-focus='control'
        data-placeholder={empty || undefined}
        className={cx('rdk-select-panel__trigger', className)}
        onPress={() => panel.setOpen(!panel.isOpen)}
        {...props}
      >
        <span {...part('rdk-select-panel__value')}>{summary}</span>
        <span
          {...part('rdk-select-panel__caret')}
          aria-hidden='true'
        >
          <IconChevronDown />
        </span>
      </RACButton>
    );
  },
);

export const SelectPanelPopover = forwardRef<HTMLDivElement, { className?: string; children?: ReactNode }>(
  function SelectPanelPopover({ className, children, ...props }, ref) {
    const panel = useSelectPanel();
    if (!panel) return null;
    return (
      <RACPopover
        ref={ref as never}
        triggerRef={panel.triggerRef}
        isNonModal
        isOpen={panel.isOpen}
        onOpenChange={panel.setOpen}
        offset={4}
        data-rdk-sheen='true'
        data-rdk-part={markedName('rdk-select-panel__popover')}
        className={cx('rdk-popover', 'rdk-select-panel__popover', className)}
        {...props}
      >
        {children}
      </RACPopover>
    );
  },
);

export const SelectPanelSearch = forwardRef<
  HTMLInputElement,
  { className?: string; placeholder?: string; 'aria-label'?: string }
>(function SelectPanelSearch({ className, placeholder = 'Filter…', ...props }, ref) {
  const panel = useSelectPanel();
  if (!panel) return null;
  return (
    <div {...part('rdk-select-panel__search')}>
      <span
        {...part('rdk-select-panel__search-icon')}
        aria-hidden='true'
      >
        <IconSearch />
      </span>
      <input
        ref={ref}
        id={panel.searchId}
        type='search'
        role='searchbox'
        autoFocus
        autoComplete='off'
        aria-label={props['aria-label'] ?? 'Filter options'}
        aria-controls={panel.listId}
        value={panel.query}
        placeholder={placeholder}
        data-rdk-part={markedName('rdk-select-panel__input')}
        data-rdk-focus='control'
        className={cx('rdk-select-panel__input', className)}
        onChange={(event) => panel.setQuery(event.target.value)}
      />
    </div>
  );
});

interface SectionData {
  key: string;
  title?: string;
  items: SelectPanelItem[];
}

export const SelectPanelList = forwardRef<HTMLDivElement, { className?: string }>(function SelectPanelList(
  { className },
  ref,
) {
  const panel = useSelectPanel();
  if (!panel) return null;
  const chosen = new Set(panel.selectedKeys);
  const sections: SectionData[] = [];
  if (panel.showSelected) {
    const selectedItems = panel.filtered.filter((item) => chosen.has(item.id));
    if (selectedItems.length > 0) {
      sections.push({ key: '__selected', title: panel.labels.selected ?? 'Selected', items: selectedItems });
    }
  }
  const rest = panel.showSelected ? panel.filtered.filter((item) => !chosen.has(item.id)) : panel.filtered;
  const grouped = new Map<string, SelectPanelItem[]>();
  for (const item of rest) {
    const key = item.group ?? '';
    const bucket = grouped.get(key);
    if (bucket) bucket.push(item);
    else grouped.set(key, [item]);
  }
  for (const [key, groupItems] of grouped) {
    sections.push({ key: key || '__ungrouped', title: key || undefined, items: groupItems });
  }
  return (
    <RACListBox
      ref={(node: HTMLDivElement | null) => {
        panel.registerList(node);
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      id={panel.listId}
      aria-labelledby={panel.labelId}
      selectionMode={panel.selectionMode}
      selectionBehavior='toggle'
      selectedKeys={new Set(panel.selectedKeys)}
      onSelectionChange={(keys) => {
        panel.setSelectedKeys([...keys]);
        if (panel.selectionMode === 'single') panel.setOpen(false);
      }}
      renderEmptyState={() => <div {...part('rdk-select-panel__empty')}>{panel.labels.empty ?? 'No results'}</div>}
      data-rdk-part={markedName('rdk-select-panel__list')}
      className={cx('rdk-select-panel__list', className)}
    >
      {sections.map((section) => (
        <RACListBoxSection
          key={section.key}
          className='rdk-select-panel__section'
        >
          {section.title ? <RACHeader className='rdk-select-panel__section-header'>{section.title}</RACHeader> : null}
          {section.items.map((item) => (
            <RACListBoxItem
              key={item.id}
              id={item.id}
              textValue={item.label}
              className={({ isSelected }) => cx('rdk-select-panel__item', isSelected && 'is-selected')}
              data-rdk-part={markedName('rdk-select-panel__item')}
              data-rdk-focus='control'
            >
              {({ isSelected }) => (
                <>
                  {panel.selectionMode === 'multiple' ? (
                    <span
                      {...part('rdk-select-panel__checkbox')}
                      data-checked={isSelected ? 'true' : undefined}
                      aria-hidden='true'
                    >
                      {isSelected ? '✓' : null}
                    </span>
                  ) : null}
                  {item.leading ? (
                    <span
                      {...part('rdk-select-panel__leading')}
                      aria-hidden='true'
                    >
                      {item.leading}
                    </span>
                  ) : null}
                  <span {...part('rdk-select-panel__content')}>
                    <span {...part('rdk-select-panel__item-label')}>{item.label}</span>
                    {item.description ? (
                      <span {...part('rdk-select-panel__item-description')}>{item.description}</span>
                    ) : null}
                  </span>
                  {item.meta ? <span {...part('rdk-select-panel__meta')}>{item.meta}</span> : null}
                  {panel.selectionMode === 'single' && isSelected ? (
                    <span
                      {...part('rdk-select-panel__tick')}
                      aria-hidden='true'
                    >
                      ✓
                    </span>
                  ) : null}
                </>
              )}
            </RACListBoxItem>
          ))}
        </RACListBoxSection>
      ))}
    </RACListBox>
  );
});

export const SelectPanelFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function SelectPanelFooter(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...part('rdk-select-panel__footer')}
      className={cx('rdk-select-panel__footer', className)}
      {...props}
    />
  );
});

export const SelectPanel = {
  Root: SelectPanelRoot,
  Label: SelectPanelLabel,
  Trigger: SelectPanelTrigger,
  Popover: SelectPanelPopover,
  Search: SelectPanelSearch,
  List: SelectPanelList,
  Footer: SelectPanelFooter,
};
