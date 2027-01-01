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
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import type { TagRemoveLabel } from '../tag-group/tag-group.tsx';
import {
  ListBox as RACListBox,
  ListBoxItem as RACListBoxItem,
  Popover as RACPopover,
  type Key,
} from 'react-aria-components';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconChevronDown } from '../../lib/icons.tsx';
import type { ControlSize, FieldShape, FieldSurface } from '../../lib/types.ts';
import { FieldAxesProvider, fieldGlassAttr, useFieldAxes } from '../../lib/field-axes.tsx';
import { TagGroup } from '../tag-group/tag-group.tsx';
import { claimExclusivePopover } from '../../lib/exclusive-popover.ts';
import '../tag-group/tag-group.css';

export interface MultiComboBoxItem {
  id: string;
  label: string;
}

interface Ctx {
  fieldId: string;
  labelId: string;
  listId: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  groupRef: React.RefObject<HTMLDivElement | null>;
  registerInput: (node: HTMLInputElement | null) => void;
  registerGroup: (node: HTMLDivElement | null) => void;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  inputValue: string;
  setInputValue: (value: string) => void;
  selectedKeys: Key[];
  setSelectedKeys: (keys: Key[]) => void;
  items: MultiComboBoxItem[];
  filtered: MultiComboBoxItem[];
  /** Rich option content; the item's `label` still drives filtering, tags and `textValue`. */
  renderItem?: (item: MultiComboBoxItem) => ReactNode;
  placeholder?: string;
  isDisabled?: boolean;
  removeLabel?: TagRemoveLabel;
  /** The words the field speaks on its own: the empty list and nothing else. */
  labels?: { empty?: string };
}

const MultiComboBoxContext = createContext<Ctx | null>(null);
export const useMultiComboBox = () => useContext(MultiComboBoxContext);

export interface MultiComboBoxRootProps {
  id?: string;
  items: MultiComboBoxItem[];
  /** Rich option content; the item's `label` still drives filtering, tags and `textValue`. */
  renderItem?: (item: MultiComboBoxItem) => ReactNode;
  selectedKeys?: Iterable<Key>;
  defaultSelectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
  inputValue?: string;
  defaultInputValue?: string;
  onInputChange?: (value: string) => void;
  placeholder?: string;
  isDisabled?: boolean;
  size?: ControlSize;
  shape?: FieldShape;
  surface?: FieldSurface;
  removeLabel?: TagRemoveLabel;
  /** The words the field speaks on its own: the empty list and nothing else. */
  labels?: { empty?: string };
  className?: string;
  children?: ReactNode;
}

/**
 * The multiple root of ComboBox.
 *
 * Typing filters, picking adds a tag and clears the input, and the list stays open while you keep typing — the
 * whole point of an autocomplete that accepts several answers is that you should not have to reopen it.
 *
 * It is built on a listbox in a popover rather than on React Aria's ComboBox, which is single by construction;
 * the input carries the combobox role and its attributes, and the listbox carries the multi-selection.
 */
export const MultiComboBoxRoot = forwardRef<HTMLDivElement, MultiComboBoxRootProps>(function MultiComboBoxRoot(
  {
    id,
    items,
    renderItem,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    inputValue,
    defaultInputValue,
    onInputChange,
    placeholder,
    isDisabled,
    size = 'md',
    shape = 'rounded',
    surface = 'solid',
    removeLabel,
    labels,
    className,
    children,
  },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? `rdk-multicombo-${autoId}`;
  const listId = `${fieldId}-list`;
  const [uncontrolledKeys, setUncontrolledKeys] = useState<Key[]>(() => [...(defaultSelectedKeys ?? [])]);
  const [uncontrolledInput, setUncontrolledInput] = useState(defaultInputValue ?? '');
  const [isOpen, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  /* Written by the provider, read by the parts: a mutable object handed out through context is a render
   * with a side effect wearing a different hat. */
  const registerInput = useCallback((node: HTMLInputElement | null) => {
    inputRef.current = node;
  }, []);
  const registerGroup = useCallback((node: HTMLDivElement | null) => {
    groupRef.current = node;
  }, []);

  const selected = selectedKeys ? [...selectedKeys] : uncontrolledKeys;
  const text = inputValue ?? uncontrolledInput;

  const setSelectedKeys = (keys: Key[]) => {
    if (!selectedKeys) setUncontrolledKeys(keys);
    onSelectionChange?.(new Set(keys));
  };

  const setInputValue = (value: string) => {
    if (inputValue === undefined) setUncontrolledInput(value);
    onInputChange?.(value);
  };

  /*
   * The same dismissal and exclusivity rules as the multiple Select: Escape returns focus to the input, a
   * pointer down outside the root and the popover closes, focus moving into a dialog/overlay closes, and only
   * one multi-value popover (Select or ComboBox) may be open at a time.
   */
  useEffect(() => {
    if (!isOpen) return;
    const entry = { close: () => setOpen(false) };
    const release = claimExclusivePopover(entry);
    const popoverOf = () => document.getElementById(listId)?.closest('[data-rdk-part="combobox__popover"]');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setOpen(false);
      inputRef.current?.focus();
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
  }, [isOpen, listId]);

  const filtered = useMemo(() => {
    // `normalize('NFD')` and the diacritic strip: typing "elettricista" has to find "Elettricista" and typing
    // "citta" has to find "Città". A latin keyboard is not a reason to miss a result.
    const fold = (value: string) =>
      value
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase();
    const needle = fold(text.trim());
    if (!needle) return items;
    return needle ? items.filter((item) => fold(item.label).includes(needle)) : items;
  }, [items, text]);

  return (
    <MultiComboBoxContext.Provider
      value={{
        fieldId,
        labelId: `${fieldId}-label`,
        listId,
        inputRef,
        groupRef,
        registerInput,
        registerGroup,
        isOpen,
        setOpen,
        inputValue: text,
        setInputValue,
        selectedKeys: selected,
        setSelectedKeys,
        items,
        filtered,
        renderItem,
        labels,
        placeholder,
        isDisabled,
        removeLabel,
      }}
    >
      <FieldAxesProvider
        shape={shape}
        surface={surface}
      >
        <div
          ref={(node) => {
            rootRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
          }}
          data-rdk-part={markedName('rdk-combobox')}
          className={cx('rdk-combobox', 'rdk-combobox--multiple', className)}
          data-size={size}
          data-shape={shape}
          data-surface={surface}
          data-disabled={isDisabled ? '' : undefined}
          data-open={isOpen ? '' : undefined}
        >
          {children}
        </div>
      </FieldAxesProvider>
    </MultiComboBoxContext.Provider>
  );
});

export const MultiComboBoxLabel = forwardRef<HTMLLabelElement, { className?: string; children?: ReactNode }>(
  function MultiComboBoxLabelPart({ className, children, ...props }, ref) {
    const multi = useMultiComboBox();
    return (
      <label
        ref={ref}
        id={multi?.labelId}
        htmlFor={multi?.fieldId}
        data-rdk-part={markedName('rdk-combobox__label')}
        className={cx('rdk-combobox__label', 'rdk-label--md', className)}
        {...props}
      >
        {children}
      </label>
    );
  },
);

export const MultiComboBoxGroup = forwardRef<HTMLDivElement, { className?: string; children?: ReactNode }>(
  function MultiComboBoxGroupPart({ className, children, ...props }, ref) {
    const multi = useMultiComboBox();
    const { surface } = useFieldAxes();
    if (!multi) return null;

    return (
      <div
        ref={(node: HTMLDivElement | null) => {
          multi.registerGroup(node);
          if (typeof ref === 'function') (ref as (value: HTMLDivElement | null) => void)(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        data-rdk-sheen='true'
        {...fieldGlassAttr(surface)}
        data-rdk-part={markedName('rdk-combobox__group')}
        className={cx('rdk-combobox__group', 'rdk-combobox__group--multiple', className)}
        data-disabled={multi.isDisabled ? '' : undefined}
        onMouseDown={(event) => {
          /* The caret is a label for the input: pressing it must not steal the focus. */
          if ((event.target as HTMLElement).closest('.rdk-combobox__caret')) event.preventDefault();
        }}
        {...props}
      >
        {children}
        <button
          type='button'
          {...part('rdk-combobox__caret')}
          tabIndex={-1}
          aria-hidden='true'
          onClick={() => multi.inputRef.current?.focus()}
        >
          <IconChevronDown />
        </button>
      </div>
    );
  },
);

/** Selected values as removable tags; place it inside Group, outside it, or omit it for dropdown-only selection. */
export const MultiComboBoxTags = forwardRef<HTMLDivElement, { className?: string; size?: ControlSize }>(
  function MultiComboBoxTagsPart({ className, size = 'sm', ...props }, ref) {
    const multi = useMultiComboBox();
    if (!multi) return null;
    const tags = multi.selectedKeys
      .map((key) => multi.items.find((item) => item.id === key))
      .filter((item): item is MultiComboBoxItem => item !== undefined);
    if (tags.length === 0) return null;
    return (
      <TagGroup.Root
        ref={ref}
        size={size}
        onRemove={(keys) => multi.setSelectedKeys(multi.selectedKeys.filter((key) => !keys.has(key)))}
        {...part('rdk-combobox__tags')}
        className={cx('rdk-combobox__tags', className)}
        {...props}
      >
        <TagGroup.List>
          {tags.map((tag) => (
            <TagGroup.Tag
              key={tag.id}
              id={tag.id}
              textValue={tag.label}
              removeLabel={multi.removeLabel}
            >
              {tag.label}
            </TagGroup.Tag>
          ))}
        </TagGroup.List>
      </TagGroup.Root>
    );
  },
);

export const MultiComboBoxInput = forwardRef<HTMLInputElement, { className?: string }>(function MultiComboBoxInputPart(
  { className, ...props },
  ref,
) {
  const multi = useMultiComboBox();
  if (!multi) return null;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter') {
      multi.setOpen(true);
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>(`#${CSS.escape(multi.listId)} [role='option']`);
        first?.focus();
      });
      if (event.key === 'Enter') event.preventDefault();
    }
    if (event.key === 'Escape') multi.setOpen(false);
  };

  return (
    <input
      ref={(node) => {
        multi.registerInput(node);
        if (typeof ref === 'function') (ref as (value: HTMLInputElement | null) => void)(node);
        else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
      }}
      id={multi.fieldId}
      type='text'
      role='combobox'
      autoComplete='off'
      aria-autocomplete='list'
      aria-expanded={multi.isOpen}
      aria-controls={multi.isOpen ? multi.listId : undefined}
      aria-labelledby={multi.labelId}
      aria-disabled={multi.isDisabled || undefined}
      disabled={multi.isDisabled}
      value={multi.inputValue}
      placeholder={multi.placeholder}
      data-rdk-part={markedName('rdk-combobox__input')}
      className={cx('rdk-combobox__input', className)}
      onChange={(event) => {
        multi.setInputValue(event.target.value);
        if (!multi.isOpen) multi.setOpen(true);
      }}
      onFocus={() => multi.setOpen(true)}
      onClick={() => multi.setOpen(true)}
      onKeyDown={onKeyDown}
      {...props}
    />
  );
});

export const MultiComboBoxPopover = forwardRef<HTMLDivElement, { className?: string; children?: ReactNode }>(
  function MultiComboBoxPopoverPart({ className, children, ...props }, ref) {
    const multi = useMultiComboBox();
    if (!multi) return null;
    return (
      <RACPopover
        ref={ref as never}
        triggerRef={multi.groupRef}
        isNonModal
        isOpen={multi.isOpen}
        onOpenChange={multi.setOpen}
        offset={4}
        data-rdk-sheen='true'
        data-rdk-part={markedName('rdk-combobox__popover')}
        className={cx('rdk-popover', 'rdk-combobox__popover', className)}
        {...props}
      >
        {children}
      </RACPopover>
    );
  },
);

/**
 * The filtered list. In multiple mode the options come from `items`, because a filter needs labels as data —
 * matching on rendered children would mean reading the DOM back.
 */
export const MultiComboBoxList = forwardRef<HTMLDivElement, { className?: string }>(function MultiComboBoxListPart(
  { className },
  ref,
) {
  const multi = useMultiComboBox();
  if (!multi) return null;
  return (
    <RACListBox
      ref={ref}
      id={multi.listId}
      aria-labelledby={multi.labelId}
      selectionMode='multiple'
      selectionBehavior='toggle'
      selectedKeys={new Set(multi.selectedKeys)}
      onSelectionChange={(keys) => {
        multi.setSelectedKeys([...keys]);
        /* A pick answers the question the typing was asking: the field goes back to empty, the list stays open. */
        multi.setInputValue('');
      }}
      renderEmptyState={() => <div {...part('rdk-combobox__empty')}>{multi.labels?.empty ?? 'No results'}</div>}
      data-rdk-part={markedName('rdk-combobox__list')}
      className={cx('rdk-combobox__list', 'rdk-combobox__list--multiple', className)}
    >
      {multi.filtered.map((item) => (
        <RACListBoxItem
          key={item.id}
          id={item.id}
          textValue={item.label}
          {...part('rdk-combobox__item')}
        >
          {multi.renderItem ? multi.renderItem(item) : item.label}
        </RACListBoxItem>
      ))}
    </RACListBox>
  );
});
