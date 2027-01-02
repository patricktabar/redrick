import type { DateValue } from '@internationalized/date';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import { Badge, type BadgeTone } from '../badge/index.ts';
import { Calendar } from '../calendar/index.ts';
import { DatePicker } from '../date-picker/index.ts';
import { DescriptionList } from '../description-list/index.ts';
import { Editable } from '../editable/index.ts';
import { SelectPanel } from '../select-panel/index.ts';
import './property-grid.css';

export const PROPERTY_GRID_EDITORS = ['text', 'select', 'multi-select', 'date', 'relation'] as const;
export type PropertyGridEditor = (typeof PROPERTY_GRID_EDITORS)[number];

export interface PropertyGridOption {
  id: string;
  label: string;
  /** A tone paints the selected value as a coloured pill. */
  tone?: BadgeTone;
  description?: string;
  /** Section heading in the picker. */
  group?: string;
  /** Extra searchable text that is not shown. */
  keywords?: string;
}

interface PropertyGridRowBase {
  /** The label column. */
  label: ReactNode;
  /** Names the row for assistive tech; defaults to `label` when it is a string. */
  ariaLabel?: string;
  /** Context under the value: a unit, a source, a timestamp. */
  hint?: ReactNode;
  readOnly?: boolean;
  isDisabled?: boolean;
  /** What an absent value says. The row keeps its place: `—` by default. */
  emptyLabel?: string;
  className?: string;
}

export interface PropertyGridTextRowProps extends PropertyGridRowBase {
  editor?: 'text';
  value?: string | null;
  defaultValue?: string;
  placeholder?: string;
  onCommit?: (value: string) => void;
  onCancel?: () => void;
}

export interface PropertyGridSelectRowProps extends PropertyGridRowBase {
  editor: 'select' | 'relation';
  value?: string | null;
  defaultValue?: string | null;
  options: PropertyGridOption[];
  placeholder?: string;
  onCommit?: (value: string | null) => void;
  onCancel?: () => void;
}

export interface PropertyGridMultiSelectRowProps extends PropertyGridRowBase {
  editor: 'multi-select';
  value?: string[] | null;
  defaultValue?: string[] | null;
  options: PropertyGridOption[];
  placeholder?: string;
  onCommit?: (value: string[]) => void;
  onCancel?: () => void;
}

export interface PropertyGridDateRowProps extends PropertyGridRowBase {
  editor: 'date';
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  onCommit?: (value: DateValue | null) => void;
  onCancel?: () => void;
}

export type PropertyGridRowProps =
  | PropertyGridTextRowProps
  | PropertyGridSelectRowProps
  | PropertyGridMultiSelectRowProps
  | PropertyGridDateRowProps;

export interface PropertyGridProps extends Omit<HTMLAttributes<HTMLDListElement>, 'children'> {
  children?: ReactNode;
  /** Accessible name for the whole grid. */
  label?: string;
  /** Chrome words for the date editor; English defaults, override for another language. */
  labels?: { openCalendar?: string; previousMonth?: string; nextMonth?: string };
  size?: ControlSize;
  readOnly?: boolean;
  isDisabled?: boolean;
}

interface PropertyGridContextValue {
  size: ControlSize;
  readOnly: boolean;
  isDisabled: boolean;
  labels: Required<NonNullable<PropertyGridProps['labels']>>;
}

const DEFAULT_LABELS: Required<NonNullable<PropertyGridProps['labels']>> = {
  openCalendar: 'Open calendar',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
};

const PropertyGridContext = createContext<PropertyGridContextValue>({
  size: 'md',
  readOnly: false,
  isDisabled: false,
  labels: DEFAULT_LABELS,
});

const usePropertyGrid = () => useContext(PropertyGridContext);

const rowNameOf = (label: ReactNode, ariaLabel?: string) =>
  ariaLabel ?? (typeof label === 'string' ? label : 'Property');

const useInlineValue = <T,>(value: T | undefined, initial: T) => {
  const [uncontrolled, setUncontrolled] = useState<T>(initial);
  const isControlled = value !== undefined;
  const current = isControlled ? (value as T) : uncontrolled;
  const setCurrent = useCallback(
    (next: T) => {
      if (!isControlled) setUncontrolled(next);
    },
    [isControlled],
  );
  return { current, setCurrent };
};

interface InlineEditOptions<T> {
  current: T;
  setCurrent: (next: T) => void;
  onCommit?: (next: T) => void;
  onCancel?: () => void;
  popoverSelector?: string;
  shouldCommitOnEnter?: (target: EventTarget | null) => boolean;
}

/**
 * One row's read-to-edit state: the draft, the commit and cancel moments, and the focus that returns
 * to the value after either. Escape is caught in the capture phase so a popover that also listens for
 * it closes as part of the revert instead of swallowing the key.
 */
function useInlineEdit<T>({
  current,
  setCurrent,
  onCommit,
  onCancel,
  popoverSelector,
  shouldCommitOnEnter,
}: InlineEditOptions<T>) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraftState] = useState<T>(current);
  const draftRef = useRef(current);
  const editingRef = useRef(false);
  const settledRef = useRef(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const wasEditing = useRef(false);

  /* Focus return lives in an effect, not a frame callback: the value button is already mounted (the
   * display stays in the DOM for zero layout shift), so it is ready the moment the editor closes. */
  useEffect(() => {
    if (wasEditing.current && !editing) triggerRef.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  const start = useCallback(() => {
    settledRef.current = false;
    editingRef.current = true;
    setDraftState(current);
    draftRef.current = current;
    setEditing(true);
  }, [current]);

  const setDraft = useCallback((next: T) => {
    setDraftState(next);
    draftRef.current = next;
  }, []);

  const commit = useCallback(
    (next?: T) => {
      if (!editingRef.current || settledRef.current) return;
      const value = next === undefined ? draftRef.current : next;
      settledRef.current = true;
      editingRef.current = false;
      setCurrent(value);
      setEditing(false);
      onCommit?.(value);
    },
    [onCommit, setCurrent],
  );

  const cancel = useCallback(() => {
    if (!editingRef.current || settledRef.current) return;
    settledRef.current = true;
    editingRef.current = false;
    setDraftState(current);
    draftRef.current = current;
    setEditing(false);
    onCancel?.();
  }, [onCancel, current]);

  const commitRef = useRef(commit);
  const cancelRef = useRef(cancel);
  const enterRef = useRef(shouldCommitOnEnter);

  useEffect(() => {
    commitRef.current = commit;
    cancelRef.current = cancel;
    enterRef.current = shouldCommitOnEnter;
  }, [commit, cancel, shouldCommitOnEnter]);

  useEffect(() => {
    if (!editing) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        cancelRef.current();
        return;
      }
      if (event.key === 'Enter' && enterRef.current?.(event.target)) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        commitRef.current();
      }
    };
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Element | null;
      if (next && (editorRef.current?.contains(next) || (popoverSelector && next.closest(popoverSelector)))) {
        return;
      }
      commitRef.current();
    };
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, [editing, popoverSelector]);

  const onEditorBlur = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      const next = event.relatedTarget as Element | null;
      if (next && (editorRef.current?.contains(next) || (popoverSelector && next.closest(popoverSelector)))) {
        return;
      }
      commitRef.current();
    },
    [popoverSelector],
  );

  return {
    editing,
    draft,
    setDraft,
    start,
    commit,
    cancel,
    triggerRef,
    editorRef,
    onEditorBlur,
    settledRef,
  };
}

interface ValueCellProps {
  editing?: boolean;
  readOnly?: boolean;
  display: ReactNode;
  editor?: ReactNode;
  onActivate?: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  editorRef?: React.RefObject<HTMLDivElement | null>;
  onEditorBlur?: (event: ReactFocusEvent<HTMLDivElement>) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

function ValueCell({
  editing = false,
  readOnly = false,
  display,
  editor,
  onActivate,
  triggerRef,
  editorRef,
  onEditorBlur,
  ariaLabel,
  disabled = false,
}: ValueCellProps) {
  return (
    <div
      {...part('rdk-property-grid__value')}
      data-editing={editing ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
    >
      <div
        {...part('rdk-property-grid__display')}
        aria-hidden={editing || undefined}
      >
        {onActivate ? (
          <button
            ref={triggerRef}
            type='button'
            {...part('rdk-property-grid__trigger')}
            data-rdk-focus='control'
            aria-label={ariaLabel}
            disabled={disabled}
            tabIndex={editing ? -1 : undefined}
            onClick={onActivate}
          >
            {display}
          </button>
        ) : (
          <span {...part('rdk-property-grid__text')}>{display}</span>
        )}
      </div>
      {editing ? (
        <div
          ref={editorRef}
          {...part('rdk-property-grid__editor')}
          onBlur={onEditorBlur}
        >
          {editor}
        </div>
      ) : null}
    </div>
  );
}

function EmptyValue({ children }: { children: ReactNode }) {
  return <span {...part('rdk-property-grid__empty')}>{children}</span>;
}

function Pills({ children }: { children: ReactNode }) {
  return <span {...part('rdk-property-grid__pills')}>{children}</span>;
}

function optionBadge(option: PropertyGridOption, multiple: boolean) {
  if (!multiple && !option.tone) return option.label;
  return (
    <Badge
      tone={option.tone ?? 'neutral'}
      emphasis='subtle'
      size='sm'
    >
      {option.label}
    </Badge>
  );
}

function optionsDisplay(options: PropertyGridOption[], ids: string[], multiple: boolean, emptyLabel: string) {
  if (ids.length === 0) return <EmptyValue>{emptyLabel}</EmptyValue>;
  const nodes = ids.map((id, index) => {
    const option = options.find((entry) => entry.id === id);
    const content = option ? optionBadge(option, multiple) : id;
    return <span key={`${id}-${index}`}>{content}</span>;
  });
  return multiple ? <Pills>{nodes}</Pills> : <>{nodes[0]}</>;
}

const commitOnEnterSingle = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  if (target.closest('[role="option"]')) return false;
  return Boolean(
    target.closest('[data-rdk-part="select-panel__trigger"]') ||
      target.closest('[data-rdk-part="select-panel__input"]'),
  );
};

const commitOnEnterMulti = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest('[data-rdk-part="select-panel__trigger"]') ||
      target.closest('[data-rdk-part="select-panel__input"]') ||
      target.closest('[data-rdk-part="select-panel__list"]') ||
      target.closest('[role="option"]'),
  );
};

const commitOnEnterDate = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  if (target.closest('button, [role="gridcell"], [role="button"]')) return false;
  return Boolean(
    target.closest('[role="spinbutton"]') ||
      target.closest('[data-rdk-part="date__segment"]') ||
      target.closest('[data-rdk-part="datepicker__group"]'),
  );
};

const TextRow = forwardRef<HTMLDivElement, PropertyGridTextRowProps>(function TextRow(
  {
    label,
    ariaLabel,
    hint,
    readOnly,
    isDisabled,
    emptyLabel = '—',
    placeholder,
    value,
    defaultValue = '',
    onCommit,
    onCancel,
    className,
  },
  ref,
) {
  const context = usePropertyGrid();
  const resolvedReadOnly = readOnly ?? context.readOnly;
  const resolvedDisabled = isDisabled ?? context.isDisabled;
  const rowName = rowNameOf(label, ariaLabel);
  const { current, setCurrent } = useInlineValue<string>(
    value === undefined ? undefined : (value ?? ''),
    defaultValue,
  );
  const shown = current === '' ? <EmptyValue>{emptyLabel}</EmptyValue> : current;
  const valueLabel = `${rowName}: ${current === '' ? emptyLabel : current}`;

  const details = resolvedReadOnly ? (
    <ValueCell
      readOnly
      display={shown}
      ariaLabel={valueLabel}
    />
  ) : (
    <div {...part('rdk-property-grid__value')}>
      <Editable
        value={current}
        onCommit={(next) => {
          setCurrent(next);
          onCommit?.(next);
        }}
        onCancel={onCancel}
        isDisabled={resolvedDisabled}
        size={context.size}
        placeholder={{ preview: emptyLabel, edit: placeholder ?? '' }}
      >
        <Editable.Preview aria-label={valueLabel} />
        <Editable.Input
          aria-label={valueLabel}
          placeholder={placeholder}
        />
      </Editable>
    </div>
  );

  return (
    <DescriptionList.Item
      ref={ref}
      term={label}
      hint={hint}
      className={cx('rdk-property-grid__row', className)}
      data-rdk-part={markedName('rdk-property-grid__row')}
      role='group'
      aria-label={rowName}
      data-readonly={resolvedReadOnly ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
      details={details}
    />
  );
});

const SelectRow = forwardRef<HTMLDivElement, PropertyGridSelectRowProps>(function SelectRow(
  {
    label,
    ariaLabel,
    hint,
    readOnly,
    isDisabled,
    emptyLabel = '—',
    placeholder = 'Select…',
    value,
    defaultValue = null,
    options,
    onCommit,
    onCancel,
    className,
  },
  ref,
) {
  const context = usePropertyGrid();
  const resolvedReadOnly = readOnly ?? context.readOnly;
  const resolvedDisabled = isDisabled ?? context.isDisabled;
  const rowName = rowNameOf(label, ariaLabel);
  const { current, setCurrent } = useInlineValue<string | null>(value, defaultValue);
  const { editing, draft, setDraft, start, commit, triggerRef, editorRef, onEditorBlur, settledRef } =
    useInlineEdit<string | null>({
      current,
      setCurrent,
      onCommit,
      onCancel,
      popoverSelector: '[data-rdk-part="select-panel__popover"]',
      shouldCommitOnEnter: commitOnEnterSingle,
    });

  const shown = optionsDisplay(options, current ? [current] : [], false, emptyLabel);
  const valueLabel = `${rowName}: ${
    current
      ? (options.find((option) => option.id === current)?.label ?? current)
      : emptyLabel
  }`;

  const details = (
    <ValueCell
      editing={editing}
      readOnly={resolvedReadOnly}
      display={shown}
      ariaLabel={valueLabel}
      disabled={resolvedDisabled}
      onActivate={resolvedReadOnly || resolvedDisabled ? undefined : start}
      triggerRef={triggerRef}
      editorRef={editorRef}
      onEditorBlur={onEditorBlur}
      editor={
        <SelectPanel.Root
          items={options.map((option) => ({
            id: option.id,
            label: option.label,
            description: option.description,
            group: option.group,
            keywords: option.keywords,
          }))}
          selectionMode='single'
          selectedKeys={draft ? [draft] : []}
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            const id = next === undefined ? null : String(next);
            setDraft(id);
            commit(id);
          }}
          defaultOpen
          onOpenChange={(open) => {
            if (!open && !settledRef.current) commit();
          }}
          placeholder={placeholder}
          size={context.size}
          isDisabled={resolvedDisabled}
        >
          <SelectPanel.Label
            className='rdk-property-grid__sr-only'
            data-rdk-part={markedName('rdk-property-grid__sr-only')}
          >
            {rowName}
          </SelectPanel.Label>
          <SelectPanel.Trigger />
          <SelectPanel.Popover>
            <SelectPanel.Search aria-label={`Filter ${rowName}`} />
            <SelectPanel.List />
          </SelectPanel.Popover>
        </SelectPanel.Root>
      }
    />
  );

  return (
    <DescriptionList.Item
      ref={ref}
      term={label}
      hint={hint}
      className={cx('rdk-property-grid__row', className)}
      data-rdk-part={markedName('rdk-property-grid__row')}
      role='group'
      aria-label={rowName}
      data-editing={editing ? '' : undefined}
      data-readonly={resolvedReadOnly ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
      details={details}
    />
  );
});

const MultiSelectRow = forwardRef<HTMLDivElement, PropertyGridMultiSelectRowProps>(function MultiSelectRow(
  {
    label,
    ariaLabel,
    hint,
    readOnly,
    isDisabled,
    emptyLabel = '—',
    placeholder = 'Select…',
    value,
    defaultValue = [],
    options,
    onCommit,
    onCancel,
    className,
  },
  ref,
) {
  const context = usePropertyGrid();
  const resolvedReadOnly = readOnly ?? context.readOnly;
  const resolvedDisabled = isDisabled ?? context.isDisabled;
  const rowName = rowNameOf(label, ariaLabel);
  const initial = value === undefined ? (defaultValue ?? []) : (value ?? []);
  const { current, setCurrent } = useInlineValue<string[]>(value === undefined ? undefined : initial, initial);
  const { editing, draft, setDraft, start, commit, triggerRef, editorRef, onEditorBlur, settledRef } =
    useInlineEdit<string[]>({
      current,
      setCurrent,
      onCommit,
      onCancel,
      popoverSelector: '[data-rdk-part="select-panel__popover"]',
      shouldCommitOnEnter: commitOnEnterMulti,
    });

  const shown = optionsDisplay(options, current, true, emptyLabel);
  const valueLabel = `${rowName}: ${
    current.length === 0
      ? emptyLabel
      : current.map((id) => options.find((option) => option.id === id)?.label ?? id).join(', ')
  }`;

  const details = (
    <ValueCell
      editing={editing}
      readOnly={resolvedReadOnly}
      display={shown}
      ariaLabel={valueLabel}
      disabled={resolvedDisabled}
      onActivate={resolvedReadOnly || resolvedDisabled ? undefined : start}
      triggerRef={triggerRef}
      editorRef={editorRef}
      onEditorBlur={onEditorBlur}
      editor={
        <SelectPanel.Root
          items={options.map((option) => ({
            id: option.id,
            label: option.label,
            description: option.description,
            group: option.group,
            keywords: option.keywords,
          }))}
          selectionMode='multiple'
          selectedKeys={draft}
          onSelectionChange={(keys) => setDraft([...keys].map(String))}
          defaultOpen
          onOpenChange={(open) => {
            if (!open && !settledRef.current) commit();
          }}
          placeholder={placeholder}
          size={context.size}
          isDisabled={resolvedDisabled}
        >
          <SelectPanel.Label
            className='rdk-property-grid__sr-only'
            data-rdk-part={markedName('rdk-property-grid__sr-only')}
          >
            {rowName}
          </SelectPanel.Label>
          <SelectPanel.Trigger />
          <SelectPanel.Popover>
            <SelectPanel.Search aria-label={`Filter ${rowName}`} />
            <SelectPanel.List />
          </SelectPanel.Popover>
        </SelectPanel.Root>
      }
    />
  );

  return (
    <DescriptionList.Item
      ref={ref}
      term={label}
      hint={hint}
      className={cx('rdk-property-grid__row', className)}
      data-rdk-part={markedName('rdk-property-grid__row')}
      role='group'
      aria-label={rowName}
      data-editing={editing ? '' : undefined}
      data-readonly={resolvedReadOnly ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
      details={details}
    />
  );
});

const DateRow = forwardRef<HTMLDivElement, PropertyGridDateRowProps>(function DateRow(
  {
    label,
    ariaLabel,
    hint,
    readOnly,
    isDisabled,
    emptyLabel = '—',
    value,
    defaultValue = null,
    onCommit,
    onCancel,
    className,
  },
  ref,
) {
  const context = usePropertyGrid();
  const resolvedReadOnly = readOnly ?? context.readOnly;
  const resolvedDisabled = isDisabled ?? context.isDisabled;
  const rowName = rowNameOf(label, ariaLabel);
  const { current, setCurrent } = useInlineValue<DateValue | null>(value, defaultValue);
  const { editing, draft, setDraft, start, triggerRef, editorRef, onEditorBlur } =
    useInlineEdit<DateValue | null>({
      current,
      setCurrent,
      onCommit,
      onCancel,
      popoverSelector: '[data-rdk-part="datepicker__popover"]',
      shouldCommitOnEnter: commitOnEnterDate,
    });

  useEffect(() => {
    if (!editing) return;
    const segment = editorRef.current?.querySelector<HTMLElement>('[role="spinbutton"]');
    segment?.focus();
  }, [editing, editorRef]);

  const shown = current ? current.toString() : <EmptyValue>{emptyLabel}</EmptyValue>;
  const valueLabel = `${rowName}: ${current ? current.toString() : emptyLabel}`;

  const details = (
    <ValueCell
      editing={editing}
      readOnly={resolvedReadOnly}
      display={shown}
      ariaLabel={valueLabel}
      disabled={resolvedDisabled}
      onActivate={resolvedReadOnly || resolvedDisabled ? undefined : start}
      triggerRef={triggerRef}
      editorRef={editorRef}
      onEditorBlur={onEditorBlur}
      editor={
        <DatePicker.Root
          value={draft}
          onChange={(next) => setDraft(next)}
          size={context.size}
          aria-label={rowName}
          isDisabled={resolvedDisabled}
        >
          <DatePicker.Group>
            <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
            <DatePicker.Button aria-label={context.labels.openCalendar} />
          </DatePicker.Group>
          <DatePicker.Popover>
            <Calendar.Root>
              <Calendar.Header>
                <Calendar.NavButton
                  direction='previous'
                  aria-label={context.labels.previousMonth}
                />
                <Calendar.Heading />
                <Calendar.NavButton
                  direction='next'
                  aria-label={context.labels.nextMonth}
                />
              </Calendar.Header>
              <Calendar.Grid>
                <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
                <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
              </Calendar.Grid>
            </Calendar.Root>
          </DatePicker.Popover>
        </DatePicker.Root>
      }
    />
  );

  return (
    <DescriptionList.Item
      ref={ref}
      term={label}
      hint={hint}
      className={cx('rdk-property-grid__row', className)}
      data-rdk-part={markedName('rdk-property-grid__row')}
      role='group'
      aria-label={rowName}
      data-editing={editing ? '' : undefined}
      data-readonly={resolvedReadOnly ? '' : undefined}
      data-disabled={resolvedDisabled ? '' : undefined}
      details={details}
    />
  );
});

const PropertyGridRow = forwardRef<HTMLDivElement, PropertyGridRowProps>(function PropertyGridRow(props, ref) {
  if (props.editor === 'select' || props.editor === 'relation') {
    return (
      <SelectRow
        ref={ref}
        {...(props as PropertyGridSelectRowProps)}
      />
    );
  }
  if (props.editor === 'multi-select') {
    return (
      <MultiSelectRow
        ref={ref}
        {...(props as PropertyGridMultiSelectRowProps)}
      />
    );
  }
  if (props.editor === 'date') {
    return (
      <DateRow
        ref={ref}
        {...(props as PropertyGridDateRowProps)}
      />
    );
  }
  return (
    <TextRow
      ref={ref}
      {...(props as PropertyGridTextRowProps)}
    />
  );
});

const PropertyGridRoot = forwardRef<HTMLDListElement, PropertyGridProps>(function PropertyGridRoot(
  { children, label, labels, size = 'md', readOnly = false, isDisabled = false, className, ...props },
  ref,
) {
  const { 'aria-label': ariaLabel, ...rest } = props;
  return (
    <PropertyGridContext.Provider value={{ size, readOnly, isDisabled, labels: { ...DEFAULT_LABELS, ...labels } }}>
      <DescriptionList.Root
        ref={ref}
        layout='inline'
        className={cx('rdk-property-grid', className)}
        data-rdk-part={markedName('rdk-property-grid')}
        data-size={size}
        data-readonly={readOnly ? '' : undefined}
        data-disabled={isDisabled ? '' : undefined}
        aria-label={ariaLabel ?? label}
        {...rest}
      >
        {children}
      </DescriptionList.Root>
    </PropertyGridContext.Provider>
  );
});

type PropertyGridComponent = typeof PropertyGridRoot & {
  Root: typeof PropertyGridRoot;
  Row: typeof PropertyGridRow;
};

export const PropertyGrid = Object.assign(PropertyGridRoot, {
  Row: PropertyGridRow,
}) as PropertyGridComponent;
/*
 * A non-enumerable alias: Storybook's public-name walk recurses over every uppercase property, and an
 * enumerable `Root` pointing at the component itself overflows the stack for every story in the docs.
 */
Object.defineProperty(PropertyGrid, 'Root', { value: PropertyGridRoot, enumerable: false });