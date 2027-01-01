import type { TagRemoveLabel } from '../tag-group/tag-group.tsx';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Button as RACButton,
  ListBox as RACListBox,
  Popover as RACPopover,
  type Key,
  type ListBoxProps,
} from 'react-aria-components';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconChevronDown } from '../../lib/icons.tsx';
import type { ControlSize, FieldShape, FieldSurface } from '../../lib/types.ts';
import { FieldAxesProvider, fieldGlassAttr, useFieldAxes } from '../../lib/field-axes.tsx';
import { TagGroup } from '../tag-group/tag-group.tsx';
import { claimExclusivePopover } from '../../lib/exclusive-popover.ts';
import '../tag-group/tag-group.css';

export interface MultiSelectItem {
  id: string;
  label: string;
}

interface MultiSelectContextValue {
  fieldId: string;
  labelId: string;
  errorId: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  listRef: React.RefObject<HTMLDivElement | null>;
  registerTrigger: (node: HTMLButtonElement | null) => void;
  registerList: (node: HTMLDivElement | null) => void;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  selectedKeys: Key[];
  setSelectedKeys: (keys: Key[]) => void;
  items: MultiSelectItem[];
  placeholder: ReactNode;
  isDisabled?: boolean;
  isInvalid?: boolean;
  removeLabel?: TagRemoveLabel;
}

const MultiSelectContext = createContext<MultiSelectContextValue | null>(null);

/** `null` outside a multiple Select — every part uses this to know which root it belongs to. */
export const useMultiSelect = () => useContext(MultiSelectContext);

export interface MultiSelectRootProps {
  id?: string;
  items?: MultiSelectItem[];
  placeholder?: ReactNode;
  selectedKeys?: Iterable<Key>;
  defaultSelectedKeys?: Iterable<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
  isDisabled?: boolean;
  isInvalid?: boolean;
  size?: ControlSize;
  shape?: FieldShape;
  surface?: FieldSurface;
  removeLabel?: TagRemoveLabel;
  className?: string;
  children?: ReactNode;
}

/**
 * The multiple root of Select.
 *
 * React Aria's `Select` is single by construction, so this is the popover pattern instead: a button that owns a
 * listbox, one selection model shared by the list and the tags in the trigger. The list stays open while
 * selecting — closing on every tick makes choosing four things four openings.
 */
export const MultiSelectRoot = forwardRef<HTMLDivElement, MultiSelectRootProps>(function MultiSelectRoot(
  {
    id,
    items = [],
    placeholder = 'Select…',
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    isDisabled,
    isInvalid,
    size = 'md',
    shape = 'rounded',
    surface = 'solid',
    removeLabel,
    className,
    children,
  },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? `rdk-multi-${autoId}`;
  const [uncontrolled, setUncontrolled] = useState<Key[]>(() => [...(defaultSelectedKeys ?? [])]);
  const selected = selectedKeys ? [...selectedKeys] : uncontrolled;
  const [isOpen, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  /* The refs are written by the provider, not by whoever reads the context: a consumer may read them, but
   * handing out mutable objects through context is how a render becomes a side effect. */
  const registerTrigger = useCallback((node: HTMLButtonElement | null) => {
    triggerRef.current = node;
  }, []);
  const registerList = useCallback((node: HTMLDivElement | null) => {
    listRef.current = node;
  }, []);

  const setSelectedKeys = (keys: Key[]) => {
    if (!selectedKeys) setUncontrolled(keys);
    onSelectionChange?.(new Set(keys));
  };

  /*
   * Dismissal and exclusivity are owned here, not by the non-modal popover: Escape closes and returns focus to the
   * trigger, a pointer down outside the root and the popover closes, focus moving into a dialog or another overlay
   * closes, and opening one multiple Select closes any other one that was open.
   */
  useEffect(() => {
    if (!isOpen) return;
    const entry = { close: () => setOpen(false) };
    const release = claimExclusivePopover(entry);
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
      const popover = listRef.current?.closest('[data-rdk-part="select__popover"]');
      if (popover?.contains(target)) return;
      setOpen(false);
    };
    /* A modal dialog (or any other overlay) takes focus: the dropdown must not stay open above it. */
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      const popover = listRef.current?.closest('[data-rdk-part="select__popover"]');
      if (popover?.contains(target)) return;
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
  }, [isOpen]);

  return (
    <MultiSelectContext.Provider
      value={{
        fieldId,
        labelId: `${fieldId}-label`,
        errorId: `${fieldId}-error`,
        triggerRef,
        listRef,
        registerTrigger,
        registerList,
        isOpen,
        setOpen,
        selectedKeys: selected,
        setSelectedKeys,
        items,
        placeholder,
        isDisabled,
        isInvalid,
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
          data-rdk-part={markedName('rdk-select')}
          className={cx('rdk-select', 'rdk-select--multiple', className)}
          data-size={size}
          data-shape={shape}
          data-surface={surface}
          data-disabled={isDisabled ? '' : undefined}
          data-invalid={isInvalid ? 'true' : undefined}
          data-open={isOpen ? '' : undefined}
        >
          {children}
        </div>
      </FieldAxesProvider>
    </MultiSelectContext.Provider>
  );
});

export const MultiLabel = forwardRef<HTMLLabelElement, { className?: string; children?: ReactNode }>(
  function MultiSelectLabel({ className, children, ...props }, ref) {
    const multi = useMultiSelect();
    return (
      <label
        ref={ref}
        id={multi?.labelId}
        htmlFor={multi?.fieldId}
        data-rdk-part={markedName('rdk-select__label')}
        className={cx('rdk-select__label', 'rdk-label--md', className)}
        {...props}
      >
        {children}
      </label>
    );
  },
);

export const MultiTrigger = forwardRef<HTMLButtonElement, { className?: string; children?: ReactNode }>(
  function MultiSelectTrigger({ className, children, ...props }, ref) {
    const multi = useMultiSelect();
    const { surface } = useFieldAxes();
    if (!multi) return null;

    return (
      <>
        <RACButton
          ref={(node: HTMLButtonElement | null) => {
            multi.registerTrigger(node);
            // React Aria's Button drops `aria-invalid` in filterDOMProps, so the invalid state is written on the
            // node itself; the message is referenced through `aria-describedby`, as FieldError wires it in single.
            if (node) {
              if (multi.isInvalid) node.setAttribute('aria-invalid', 'true');
              else node.removeAttribute('aria-invalid');
            }
            if (typeof ref === 'function') (ref as (value: HTMLButtonElement | null) => void)(node);
            else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
          }}
          id={multi.fieldId}
          type='button'
          isDisabled={multi.isDisabled}
          aria-haspopup='listbox'
          aria-expanded={multi.isOpen}
          aria-labelledby={multi.labelId}
          aria-describedby={multi.isInvalid ? multi.errorId : undefined}
          aria-controls={multi.listRef.current?.id}
          data-rdk-sheen='true'
          {...fieldGlassAttr(surface)}
          data-rdk-part={markedName('rdk-select__trigger')}
          data-invalid={multi.isInvalid ? 'true' : undefined}
          className={cx('rdk-select__trigger', 'rdk-select__trigger--summary', className)}
          onPress={() => multi.setOpen(!multi.isOpen)}
          {...props}
        >
          <span {...part('rdk-select__placeholder')}>{children ?? multi.placeholder}</span>
          <span
            {...part('rdk-select__caret')}
            aria-hidden='true'
          >
            <IconChevronDown />
          </span>
        </RACButton>
      </>
    );
  },
);

/**
 * The selected values as removable tags. A part, not a child of the trigger: place it above, below or inside
 * `Select.Field`, or omit it when the selection is only shown in the dropdown.
 */
export const MultiTags = forwardRef<HTMLDivElement, { className?: string; size?: ControlSize }>(
  function MultiSelectTags({ className, size = 'sm', ...props }, ref) {
    const multi = useMultiSelect();
    if (!multi) return null;
    const tags = multi.selectedKeys
      .map((key) => multi.items.find((entry) => entry.id === key))
      .filter((entry): entry is MultiSelectItem => entry !== undefined);
    if (tags.length === 0) return null;
    return (
      <TagGroup.Root
        ref={ref}
        size={size}
        onRemove={(keys) => multi.setSelectedKeys(multi.selectedKeys.filter((key) => !keys.has(key)))}
        {...part('rdk-select__tags')}
        className={cx('rdk-select__tags', className)}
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

/**
 * The one bordered field surface for the chips-inside layout: put `Select.Tags` and `Select.Trigger` inside it and
 * the trigger loses its own border, so chips and trigger read as one control. A plain wrapper; the parts stay
 * siblings, so no button is nested in another button.
 */
export const MultiField = forwardRef<HTMLDivElement, { className?: string; children?: ReactNode }>(
  function MultiSelectField({ className, ...props }, ref) {
    const { surface } = useFieldAxes();
    return (
      <div
        ref={ref}
        {...part('rdk-select__field')}
        data-rdk-sheen='true'
        {...fieldGlassAttr(surface)}
        className={cx('rdk-select__field', className)}
        {...props}
      />
    );
  },
);

export const MultiPopover = forwardRef<HTMLDivElement, { className?: string; children?: ReactNode }>(
  function MultiSelectPopover({ className, children, ...props }, ref) {
    const multi = useMultiSelect();
    if (!multi) return null;
    return (
      <RACPopover
        ref={ref as never}
        triggerRef={multi.triggerRef}
        isNonModal
        isOpen={multi.isOpen}
        onOpenChange={multi.setOpen}
        offset={4}
        data-rdk-sheen='true'
        data-rdk-part={markedName('rdk-select__popover')}
        className={cx('rdk-popover', 'rdk-select__popover', className)}
        {...props}
      >
        {children}
      </RACPopover>
    );
  },
);

export const MultiList = forwardRef<HTMLDivElement, Omit<ListBoxProps<object>, 'className'> & { className?: string }>(
  function MultiSelectList({ className, children, ...props }, ref) {
    const multi = useMultiSelect();
    if (!multi) return null;
    return (
      <RACListBox
        ref={(node: HTMLDivElement | null) => {
          multi.registerList(node);
          if (typeof ref === 'function') (ref as (value: HTMLDivElement | null) => void)(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        id={`${multi.fieldId}-list`}
        selectionMode='multiple'
        selectionBehavior='toggle'
        selectedKeys={new Set(multi.selectedKeys)}
        onSelectionChange={(keys) => multi.setSelectedKeys([...keys])}
        data-rdk-part={markedName('rdk-select__list')}
        className={cx('rdk-select__list', 'rdk-select__list--multiple', className)}
        {...props}
      >
        {children}
      </RACListBox>
    );
  },
);
