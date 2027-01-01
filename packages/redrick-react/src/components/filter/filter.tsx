import type { DateValue } from '@internationalized/date';
import { parseDate } from '@internationalized/date';
import { Button as RACButton, type Key } from 'react-aria-components';
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { IconPlus } from '../../lib/icons.tsx';
import { part } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import { Button } from '../button/index.ts';
import { Calendar } from '../calendar/index.ts';
import { Checkbox } from '../checkbox/index.ts';
import { CloseButton } from '../close-button/index.ts';
import { ComboBox } from '../combo-box/index.ts';
import { DatePicker } from '../date-picker/index.ts';
import { DateRangePicker } from '../date-range-picker/index.ts';
import { NumberField } from '../number-field/index.ts';
import { Popover } from '../popover/index.ts';
import { RangeCalendar } from '../range-calendar/index.ts';
import { SegmentedControl } from '../segmented-control/index.ts';
import { Select } from '../select/index.ts';
import { SelectPanel } from '../select-panel/index.ts';
import { TextField } from '../text-field/index.ts';
import './filter.css';

/* -------------------------------------------------------------------------------------------------
 * Schema and the type-driven tables
 * ----------------------------------------------------------------------------------------------- */

export const FILTER_FIELD_TYPES = [
  'string',
  'number',
  'date',
  'select',
  'multiselect',
  'status',
  'checkbox',
  'person',
] as const;
export type FilterFieldType = (typeof FILTER_FIELD_TYPES)[number];

export const FILTER_COMBINATORS = ['and', 'or'] as const;
export type FilterCombinator = (typeof FILTER_COMBINATORS)[number];

export const FILTER_OPERATOR_LABELS = {
  is: 'is',
  is_not: 'is not',
  contains: 'contains',
  not_contains: 'does not contain',
  starts_with: 'starts with',
  ends_with: 'ends with',
  is_empty: 'is empty',
  is_not_empty: 'is not empty',
  equals: 'equals',
  not_equals: 'does not equal',
  greater_than: 'is greater than',
  less_than: 'is less than',
  at_least: 'is at least',
  at_most: 'is at most',
  between: 'is between',
  is_before: 'is before',
  is_after: 'is after',
  on_or_before: 'is on or before',
  on_or_after: 'is on or after',
  is_any_of: 'is any of',
  is_none_of: 'is none of',
  has_all: 'has all of',
} as const;
export type FilterOperator = keyof typeof FILTER_OPERATOR_LABELS;

/** Type → operator table. A field may override the list with `field.operators`. */
export const FILTER_OPERATORS: Record<FilterFieldType, readonly FilterOperator[]> = {
  string: ['is', 'is_not', 'contains', 'not_contains', 'starts_with', 'ends_with', 'is_empty', 'is_not_empty'],
  number: [
    'equals',
    'not_equals',
    'greater_than',
    'less_than',
    'at_least',
    'at_most',
    'between',
    'is_empty',
    'is_not_empty',
  ],
  date: ['is', 'is_before', 'is_after', 'on_or_before', 'on_or_after', 'between', 'is_empty', 'is_not_empty'],
  select: ['is', 'is_not', 'is_empty', 'is_not_empty'],
  multiselect: ['is_any_of', 'is_none_of', 'has_all', 'is_empty', 'is_not_empty'],
  status: ['is', 'is_not', 'is_empty', 'is_not_empty'],
  checkbox: ['is', 'is_not'],
  person: ['is', 'is_not', 'is_empty', 'is_not_empty'],
};

/** Operators that ask a question of the field alone; no value control is rendered. */
export const FILTER_VALUELESS_OPERATORS = ['is_empty', 'is_not_empty'] as const;

export const FILTER_VALUE_EDITORS = {
  string: 'text',
  number: 'number',
  date: 'date',
  select: 'select',
  multiselect: 'multiselect',
  status: 'status',
  checkbox: 'checkbox',
  person: 'person',
} as const satisfies Record<FilterFieldType, string>;
export type FilterValueEditor = (typeof FILTER_VALUE_EDITORS)[FilterFieldType];
export type FilterEditor = FilterValueEditor | 'number_range' | 'date_range' | 'none';

export interface FilterOption {
  id: string;
  label: string;
  description?: string;
  group?: string;
  keywords?: string;
  tone?: string;
}

export interface FilterField {
  id: string;
  label: string;
  type: FilterFieldType;
  options?: FilterOption[];
  /** Replaces the type's operator list when the field needs a shorter or domain-specific set. */
  operators?: readonly FilterOperator[];
}

export interface FilterRangeValue {
  from: string | number | null;
  to: string | number | null;
}

export type FilterRuleValue = string | number | boolean | null | string[] | FilterRangeValue;

export interface FilterRule {
  /** Optional consumer identity; preserved through edits, never invented by the family. */
  id?: string;
  field: string;
  operator: FilterOperator;
  value: FilterRuleValue;
}

/** The controlled filter value: a combinator and its rules. The family emits it; it does not evaluate data. */
export interface FilterValue {
  combinator: FilterCombinator;
  rules: FilterRule[];
}

export const DEFAULT_FILTER_LABELS = {
  field: 'Field',
  operator: 'Operator',
  value: 'Value',
  add: 'Filter',
  addRule: 'Add rule',
  remove: 'Remove filter',
  removeRule: 'Remove rule',
  edit: 'Edit filter',
  active: 'Active filters',
  combinator: 'Combine filters',
  and: 'And',
  or: 'Or',
  builder: 'Add filter',
  empty: '…',
  checked: 'Checked',
  unchecked: 'Unchecked',
  rangeFrom: 'From',
  rangeTo: 'To',
  placeholder: 'Select…',
  valuePlaceholder: 'Enter a value',
  search: 'Search options',
  emptyOptions: 'No results',
  selected: 'Selected',
  openCalendar: 'Open calendar',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
} as const;

export type FilterLabelKey = keyof typeof DEFAULT_FILTER_LABELS;
export type ResolvedFilterLabels = Record<FilterLabelKey, string>;
export type FilterLabels = Partial<ResolvedFilterLabels>;

const resolveLabels = (labels?: FilterLabels): ResolvedFilterLabels => ({ ...DEFAULT_FILTER_LABELS, ...labels });

export const filterOperatorsFor = (field: FilterField | undefined): readonly FilterOperator[] => {
  if (!field) return [];
  if (field.operators?.length) return field.operators;
  return FILTER_OPERATORS[field.type];
};

export const filterOperatorTakesValue = (operator: FilterOperator): boolean =>
  !(FILTER_VALUELESS_OPERATORS as readonly string[]).includes(operator);

/** Type (and range operator) → the value editor the family renders. */
export const filterEditorFor = (field: FilterField | undefined, operator: FilterOperator): FilterEditor => {
  if (!field || !filterOperatorTakesValue(operator)) return 'none';
  if (operator === 'between') return field.type === 'date' ? 'date_range' : 'number_range';
  return FILTER_VALUE_EDITORS[field.type];
};

const isRange = (value: unknown): value is FilterRangeValue =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && ('from' in value || 'to' in value);

const rangeOf = (value: FilterRuleValue): FilterRangeValue => (isRange(value) ? value : { from: null, to: null });

export const filterDefaultValue = (field: FilterField | undefined, operator: FilterOperator): FilterRuleValue => {
  if (!field || !filterOperatorTakesValue(operator)) return null;
  if (operator === 'between') return { from: null, to: null };
  switch (field.type) {
    case 'string':
      return '';
    case 'multiselect':
      return [];
    case 'checkbox':
      return true;
    default:
      return null;
  }
};

const valueFits = (field: FilterField | undefined, operator: FilterOperator, value: FilterRuleValue): boolean => {
  if (!filterOperatorTakesValue(operator)) return false;
  if (operator === 'between') return isRange(value);
  switch (field?.type) {
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number';
    case 'date':
      return typeof value === 'string';
    case 'multiselect':
      return Array.isArray(value);
    case 'checkbox':
      return typeof value === 'boolean';
    default:
      return typeof value === 'string' || value === null;
  }
};

const optionLabel = (field: FilterField | undefined, id: string): string =>
  field?.options?.find((option) => option.id === id)?.label ?? id;

const formatValue = (
  value: FilterRuleValue,
  field: FilterField | undefined,
  labels: ResolvedFilterLabels,
): string => {
  if (value === null || value === undefined || value === '') return labels.empty;
  if (typeof value === 'boolean') return value ? labels.checked : labels.unchecked;
  if (Array.isArray(value)) {
    if (!value.length) return labels.empty;
    return value.map((id) => optionLabel(field, id)).join(', ');
  }
  if (isRange(value)) {
    const from = value.from === null || value.from === '' ? labels.empty : String(value.from);
    const to = value.to === null || value.to === '' ? labels.empty : String(value.to);
    return `${from} – ${to}`;
  }
  if (field && ['select', 'status', 'person'].includes(field.type)) return optionLabel(field, String(value));
  return String(value);
};

/** The human summary of one rule: field, operator and the chosen value. Product labels are honoured. */
export const filterRuleSummary = (rule: FilterRule, field: FilterField | undefined, labels?: FilterLabels): string => {
  const resolved = resolveLabels(labels);
  const fieldLabel = field?.label ?? rule.field;
  const operatorLabel = FILTER_OPERATOR_LABELS[rule.operator] ?? rule.operator;
  if (!filterOperatorTakesValue(rule.operator)) return `${fieldLabel} ${operatorLabel}`;
  const valueText = formatValue(rule.value, field, resolved);
  return `${fieldLabel} ${operatorLabel} ${valueText}`;
};

const createRule = (fields: FilterField[]): FilterRule | null => {
  const field = fields[0];
  if (!field) return null;
  const operators = filterOperatorsFor(field);
  const operator = operators[0] ?? 'is';
  return { field: field.id, operator, value: filterDefaultValue(field, operator) };
};

/* -------------------------------------------------------------------------------------------------
 * Context
 * ----------------------------------------------------------------------------------------------- */

interface FilterRootContextValue {
  fields: FilterField[];
  value: FilterValue;
  labels: ResolvedFilterLabels;
  size: ControlSize;
  isDisabled: boolean;
  setValue: (next: FilterValue) => void;
  setCombinator: (combinator: FilterCombinator) => void;
  updateRule: (index: number, rule: FilterRule) => void;
  addRule: () => void;
  removeRule: (index: number) => void;
}

const FilterRootContext = createContext<FilterRootContextValue | null>(null);

export const useFilter = () => useContext(FilterRootContext);

interface FilterRuleContextValue {
  index: number;
  rule: FilterRule;
  field?: FilterField;
  operators: readonly FilterOperator[];
  editor: FilterEditor;
  setField: (fieldId: string) => void;
  setOperator: (operator: FilterOperator) => void;
  setRuleValue: (value: FilterRuleValue) => void;
  remove: () => void;
}

const FilterRuleContext = createContext<FilterRuleContextValue | null>(null);

export const useFilterRule = () => useContext(FilterRuleContext);

const preserveId = (previous: FilterRule | undefined, next: FilterRule): FilterRule =>
  previous?.id ? { ...next, id: previous.id } : { field: next.field, operator: next.operator, value: next.value };

/* -------------------------------------------------------------------------------------------------
 * Root
 * ----------------------------------------------------------------------------------------------- */

export interface FilterRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  fields: FilterField[];
  value?: FilterValue;
  defaultValue?: FilterValue;
  onChange?: (value: FilterValue) => void;
  labels?: FilterLabels;
  size?: ControlSize;
  isDisabled?: boolean;
  children?: ReactNode;
}

const FilterRoot = forwardRef<HTMLDivElement, FilterRootProps>(function FilterRoot(
  {
    fields,
    value: valueProp,
    defaultValue,
    onChange,
    labels,
    size = 'md',
    isDisabled = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const [internal, setInternal] = useState<FilterValue>(() => defaultValue ?? { combinator: 'and', rules: [] });
  const value = valueProp ?? internal;
  const resolvedLabels = useMemo(() => resolveLabels(labels), [labels]);

  const emit = useCallback(
    (next: FilterValue) => {
      if (valueProp === undefined) setInternal(next);
      onChange?.(next);
    },
    [onChange, valueProp],
  );

  const setValue = useCallback((next: FilterValue) => emit(next), [emit]);

  const setCombinator = useCallback(
    (combinator: FilterCombinator) => emit({ ...value, combinator }),
    [emit, value],
  );

  const updateRule = useCallback(
    (index: number, rule: FilterRule) => {
      const existing = value.rules[index];
      const normalized = preserveId(existing, rule);
      const rules =
        index < value.rules.length
          ? value.rules.map((current, at) => (at === index ? normalized : current))
          : [...value.rules, normalized];
      emit({ ...value, rules });
    },
    [emit, value],
  );

  const addRule = useCallback(() => {
    const rule = createRule(fields);
    if (!rule) return;
    emit({ ...value, rules: [...value.rules, rule] });
  }, [emit, fields, value]);

  const removeRule = useCallback(
    (index: number) => {
      emit({ ...value, rules: value.rules.filter((_, at) => at !== index) });
    },
    [emit, value],
  );

  return (
    <FilterRootContext.Provider
      value={{
        fields,
        value,
        labels: resolvedLabels,
        size,
        isDisabled,
        setValue,
        setCombinator,
        updateRule,
        addRule,
        removeRule,
      }}
    >
      <div
        ref={ref}
        id={props.id ?? `rdk-filter-${autoId}`}
        {...part('rdk-filter', className)}
        data-size={size}
        data-combinator={value.combinator}
        data-disabled={isDisabled ? 'true' : undefined}
        {...props}
      >
        {children}
      </div>
    </FilterRootContext.Provider>
  );
});

/* -------------------------------------------------------------------------------------------------
 * Rule context provider
 * ----------------------------------------------------------------------------------------------- */

interface FilterRuleProviderProps {
  index: number;
  rule: FilterRule;
  onCommit?: (index: number) => void;
  children: ReactNode;
}

function FilterRuleProvider({ index, rule, onCommit, children }: FilterRuleProviderProps) {
  const root = useFilter();
  if (!root) return null;
  const field = root.fields.find((entry) => entry.id === rule.field);
  const fieldOperators = filterOperatorsFor(field);
  const operators = fieldOperators.length ? fieldOperators : FILTER_OPERATORS[field?.type ?? 'string'];
  const editor = filterEditorFor(field, rule.operator);

  const commit = (next: FilterRule) => {
    root.updateRule(index, next);
    onCommit?.(index);
  };

  const setField = (fieldId: string) => {
    const nextField = root.fields.find((entry) => entry.id === fieldId);
    if (!nextField) return;
    const nextOperators = filterOperatorsFor(nextField);
    const operator = nextOperators[0] ?? rule.operator;
    commit({ field: fieldId, operator, value: filterDefaultValue(nextField, operator) });
  };

  const setOperator = (operator: FilterOperator) => {
    const value =
      filterOperatorTakesValue(operator) && valueFits(field, operator, rule.value)
        ? rule.value
        : filterDefaultValue(field, operator);
    commit({ field: rule.field, operator, value });
  };

  const setRuleValue = (value: FilterRuleValue) => commit({ field: rule.field, operator: rule.operator, value });

  return (
    <FilterRuleContext.Provider
      value={{
        index,
        rule,
        field,
        operators,
        editor,
        setField,
        setOperator,
        setRuleValue,
        remove: () => root.removeRule(index),
      }}
    >
      {children}
    </FilterRuleContext.Provider>
  );
}

/* -------------------------------------------------------------------------------------------------
 * Parts
 * ----------------------------------------------------------------------------------------------- */

export interface FilterRuleProps {
  /** A single rule index. Omitted, the part renders one row per rule in the value. */
  index?: number;
  /** An explicit rule for a draft that is not in the value yet (used by the builder). */
  rule?: FilterRule;
  onCommit?: (index: number) => void;
  children?: ReactNode | ((rule: FilterRule, index: number, field: FilterField | undefined) => ReactNode);
  className?: string;
}

const FilterRule = forwardRef<HTMLDivElement, FilterRuleProps>(function FilterRule(
  { index, rule: ruleOverride, onCommit, children, className },
  ref,
) {
  const root = useFilter();
  if (!root) return null;

  const indices = index !== undefined ? [index] : root.value.rules.map((_, at) => at);

  if (!indices.length) return null;

  return (
    <>
      {indices.map((at) => {
        const rule = (ruleOverride && (index === undefined || at === index) ? ruleOverride : root.value.rules[at]) ?? null;
        if (!rule) return null;
        const field = root.fields.find((entry) => entry.id === rule.field);
        return (
          <FilterRuleProvider
            key={at}
            index={at}
            rule={rule}
            onCommit={onCommit}
          >
            <div
              ref={indices.length === 1 ? ref : undefined}
              {...part('rdk-filter__rule', className)}
              data-index={at}
              data-field-type={field?.type}
            >
              {typeof children === 'function' ? children(rule, at, field) : children}
            </div>
          </FilterRuleProvider>
        );
      })}
    </>
  );
});

export interface FilterFieldProps {
  className?: string;
}

const FilterField = forwardRef<HTMLDivElement, FilterFieldProps>(function FilterField({ className }, ref) {
  const root = useFilter();
  const rule = useFilterRule();
  if (!root || !rule) return null;
  if (!root.fields.length) return null;
  return (
    <div
      ref={ref}
      {...part('rdk-filter__field', className)}
    >
      <ComboBox.Root
        selectedKey={rule.rule.field ? rule.rule.field : null}
        onSelectionChange={(key: Key | null) => {
          if (key !== null) rule.setField(String(key));
        }}
        size={root.size}
        isDisabled={root.isDisabled}
      >
        <ComboBox.Label className='rdk-filter__sr-only'>
          {`${root.labels.field} ${rule.index + 1}`}
        </ComboBox.Label>
        <ComboBox.Group>
          <ComboBox.Input />
          <ComboBox.Toggle />
        </ComboBox.Group>
        <ComboBox.Popover>
          <ComboBox.List>
            {root.fields.map((field) => (
              <ComboBox.Item
                key={field.id}
                id={field.id}
                textValue={field.label}
              >
                {field.label}
              </ComboBox.Item>
            ))}
          </ComboBox.List>
        </ComboBox.Popover>
      </ComboBox.Root>
    </div>
  );
});

export interface FilterOperatorProps {
  className?: string;
}

const FilterOperator = forwardRef<HTMLDivElement, FilterOperatorProps>(function FilterOperator(
  { className },
  ref,
) {
  const root = useFilter();
  const rule = useFilterRule();
  if (!root || !rule) return null;
  const operators = rule.operators;
  if (!operators.length) return null;
  const current = operators.includes(rule.rule.operator) ? rule.rule.operator : operators[0];
  return (
    <div
      ref={ref}
      {...part('rdk-filter__operator', className)}
    >
      <Select.Root
        selectedKey={current}
        onSelectionChange={(key: Key | null) => {
          if (key !== null) rule.setOperator(key as FilterOperator);
        }}
        size={root.size}
        isDisabled={root.isDisabled}
      >
        <Select.Label className='rdk-filter__sr-only'>{`${root.labels.operator} ${rule.index + 1}`}</Select.Label>
        <Select.Trigger>
          <Select.Value />
        </Select.Trigger>
        <Select.Popover>
          <Select.List>
            {operators.map((operator) => (
              <Select.Item
                key={operator}
                id={operator}
                textValue={FILTER_OPERATOR_LABELS[operator]}
              >
                {FILTER_OPERATOR_LABELS[operator]}
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popover>
      </Select.Root>
    </div>
  );
});

function toDateValue(value: unknown): DateValue | null {
  if (typeof value !== 'string' || !value) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

const isoDate = (value: DateValue | null): string | null => (value ? value.toString().slice(0, 10) : null);

const DatePickerField = ({
  value,
  label,
  onChange,
  labels,
  size,
  isDisabled,
}: {
  value: DateValue | null;
  label: string;
  onChange: (value: DateValue | null) => void;
  labels: ResolvedFilterLabels;
  size: ControlSize;
  isDisabled: boolean;
}) => (
  <DatePicker.Root
    value={value}
    onChange={onChange}
    size={size}
    isDisabled={isDisabled}
  >
    <DatePicker.Label className='rdk-filter__sr-only'>{label}</DatePicker.Label>
    <DatePicker.Group>
      <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
      <DatePicker.Button aria-label={labels.openCalendar} />
    </DatePicker.Group>
    <DatePicker.Popover>
      <Calendar.Root>
        <Calendar.Header>
          <Calendar.NavButton
            direction='previous'
            aria-label={labels.previousMonth}
          />
          <Calendar.Heading />
          <Calendar.NavButton
            direction='next'
            aria-label={labels.nextMonth}
          />
        </Calendar.Header>
        <Calendar.Grid>
          <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
          <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
        </Calendar.Grid>
      </Calendar.Root>
    </DatePicker.Popover>
  </DatePicker.Root>
);

function NumberEditor({
  value,
  label,
  placeholder,
  onChange,
  size,
  isDisabled,
}: {
  value: number | null;
  label: string;
  placeholder: string;
  onChange: (value: number | null) => void;
  size: ControlSize;
  isDisabled: boolean;
}) {
  /*
   * React Aria's NumberField types `value` as `number`, while its state treats null as "empty" (the
   * controlled value is normalised to NaN before state is built). Passing null is what lets a filter
   * value start absent without an uncontrolled field that ignores a later reset to null.
   */
  const controlled = value === null ? (null as unknown as number) : value;
  return (
    <NumberField.Root
      value={controlled}
      onChange={(next) => onChange(Number.isNaN(next) ? null : next)}
      size={size}
      isDisabled={isDisabled}
    >
      <NumberField.Label className='rdk-filter__sr-only'>{label}</NumberField.Label>
      <NumberField.Group>
        <NumberField.Input placeholder={placeholder} />
      </NumberField.Group>
    </NumberField.Root>
  );
}

export interface FilterValueProps {
  className?: string;
}

const FilterValue = forwardRef<HTMLDivElement, FilterValueProps>(function FilterValue({ className }, ref) {
  const root = useFilter();
  const rule = useFilterRule();
  if (!root || !rule) return null;
  const { labels, size, isDisabled } = root;
  const field = rule.field;
  const editor = rule.editor;
  if (editor === 'none') return null;
  const value = rule.rule.value;
  const label = `${labels.value} ${rule.index + 1}`;
  const options = field?.options ?? [];

  let control: ReactNode;
  switch (editor) {
    case 'text':
      control = (
        <TextField.Root
          value={typeof value === 'string' ? value : ''}
          onChange={(next) => rule.setRuleValue(next)}
          size={size}
          isDisabled={isDisabled}
        >
          <TextField.Label className='rdk-filter__sr-only'>{label}</TextField.Label>
          <TextField.Control placeholder={labels.valuePlaceholder} />
        </TextField.Root>
      );
      break;
    case 'number':
      control = (
        <NumberEditor
          value={typeof value === 'number' ? value : null}
          label={label}
          placeholder={labels.valuePlaceholder}
          onChange={(next) => rule.setRuleValue(next)}
          size={size}
          isDisabled={isDisabled}
        />
      );
      break;
    case 'number_range': {
      const range = rangeOf(value);
      control = (
        <div className='rdk-filter__range'>
          <NumberEditor
            value={typeof range.from === 'number' ? range.from : null}
            label={`${labels.rangeFrom} ${rule.index + 1}`}
            placeholder={labels.rangeFrom}
            onChange={(next) => rule.setRuleValue({ ...range, from: next })}
            size={size}
            isDisabled={isDisabled}
          />
          <span
            className='rdk-filter__range-sep'
            aria-hidden='true'
          >
            –
          </span>
          <NumberEditor
            value={typeof range.to === 'number' ? range.to : null}
            label={`${labels.rangeTo} ${rule.index + 1}`}
            placeholder={labels.rangeTo}
            onChange={(next) => rule.setRuleValue({ ...range, to: next })}
            size={size}
            isDisabled={isDisabled}
          />
        </div>
      );
      break;
    }
    case 'date':
      control = (
        <DatePickerField
          value={toDateValue(value)}
          label={label}
          onChange={(next) => rule.setRuleValue(isoDate(next))}
          labels={labels}
          size={size}
          isDisabled={isDisabled}
        />
      );
      break;
    case 'date_range': {
      const range = rangeOf(value);
      const start = toDateValue(range.from);
      const end = toDateValue(range.to);
      control = (
        <DateRangePicker.Root
          value={start && end ? { start, end } : null}
          onChange={(next) =>
            rule.setRuleValue({
              from: next ? isoDate(next.start) : null,
              to: next ? isoDate(next.end) : null,
            })
          }
          size={size}
          isDisabled={isDisabled}
        >
          <DateRangePicker.Label className='rdk-filter__sr-only'>{label}</DateRangePicker.Label>
          <DateRangePicker.Group>
            <DateRangePicker.StartInput>
              {(segment) => <DateRangePicker.Segment segment={segment} />}
            </DateRangePicker.StartInput>
            <DateRangePicker.Separator />
            <DateRangePicker.EndInput>
              {(segment) => <DateRangePicker.Segment segment={segment} />}
            </DateRangePicker.EndInput>
            <DateRangePicker.Button aria-label={labels.openCalendar} />
          </DateRangePicker.Group>
          <DateRangePicker.Popover>
            <RangeCalendar.Root>
              <RangeCalendar.Header>
                <RangeCalendar.NavButton
                  direction='previous'
                  aria-label={labels.previousMonth}
                />
                <RangeCalendar.Heading />
                <RangeCalendar.NavButton
                  direction='next'
                  aria-label={labels.nextMonth}
                />
              </RangeCalendar.Header>
              <RangeCalendar.Grid>
                <RangeCalendar.GridHeader>
                  {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
                </RangeCalendar.GridHeader>
                <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
              </RangeCalendar.Grid>
            </RangeCalendar.Root>
          </DateRangePicker.Popover>
        </DateRangePicker.Root>
      );
      break;
    }
    case 'select':
    case 'status': {
      if (!options.length) {
        control = (
          <TextField.Root
            value={typeof value === 'string' ? value : ''}
            onChange={(next) => rule.setRuleValue(next)}
            size={size}
            isDisabled={isDisabled}
          >
            <TextField.Label className='rdk-filter__sr-only'>{label}</TextField.Label>
            <TextField.Control placeholder={labels.valuePlaceholder} />
          </TextField.Root>
        );
        break;
      }
      control = (
        <Select.Root
          selectedKey={typeof value === 'string' && value ? value : null}
          onSelectionChange={(key: Key | null) => rule.setRuleValue(key === null ? null : String(key))}
          size={size}
          isDisabled={isDisabled}
        >
          <Select.Label className='rdk-filter__sr-only'>{label}</Select.Label>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Popover>
            <Select.List>
              {options.map((option) => (
                <Select.Item
                  key={option.id}
                  id={option.id}
                  textValue={option.label}
                >
                  {option.label}
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popover>
        </Select.Root>
      );
      break;
    }
    case 'multiselect':
    case 'person': {
      if (!options.length) {
        control = (
          <TextField.Root
            value={typeof value === 'string' ? value : ''}
            onChange={(next) => rule.setRuleValue(next)}
            size={size}
            isDisabled={isDisabled}
          >
            <TextField.Label className='rdk-filter__sr-only'>{label}</TextField.Label>
            <TextField.Control placeholder={labels.valuePlaceholder} />
          </TextField.Root>
        );
        break;
      }
      const items = options.map((option) => ({
        id: option.id,
        label: option.label,
        description: option.description,
        group: option.group,
        keywords: option.keywords,
      }));
      const selectedKeys =
        editor === 'multiselect'
          ? Array.isArray(value)
            ? value
            : []
          : typeof value === 'string' && value
            ? [value]
            : [];
      control = (
        <SelectPanel.Root
          items={items}
          selectionMode={editor === 'multiselect' ? 'multiple' : 'single'}
          selectedKeys={selectedKeys}
          onSelectionChange={(keys) =>
            rule.setRuleValue(
              editor === 'multiselect' ? [...keys].map(String) : (String([...keys][0] ?? '') || null),
            )
          }
          placeholder={labels.placeholder}
          labels={{ selected: labels.selected, empty: labels.emptyOptions }}
          isDisabled={isDisabled}
          size={size}
        >
          <SelectPanel.Label className='rdk-filter__sr-only'>{label}</SelectPanel.Label>
          <SelectPanel.Trigger />
          <SelectPanel.Popover>
            <SelectPanel.Search placeholder={labels.search} />
            <SelectPanel.List />
          </SelectPanel.Popover>
        </SelectPanel.Root>
      );
      break;
    }
    case 'checkbox':
      control = (
        <Checkbox
          isSelected={value === true}
          onChange={(selected) => rule.setRuleValue(selected)}
          isDisabled={isDisabled}
          size={size}
        >
          {labels.checked}
        </Checkbox>
      );
      break;
    default:
      control = null;
  }

  if (!control) return null;

  return (
    <div
      ref={ref}
      {...part('rdk-filter__value', className)}
      data-editor={editor}
    >
      {control}
    </div>
  );
});

export interface FilterRemoveRuleProps {
  label?: string;
  className?: string;
}

const FilterRemoveRule = forwardRef<HTMLButtonElement, FilterRemoveRuleProps>(function FilterRemoveRule(
  { label, className },
  ref,
) {
  const root = useFilter();
  const rule = useFilterRule();
  if (!root || !rule) return null;
  return (
    <CloseButton
      ref={ref}
      className={cx('rdk-filter__remove', className)}
      size='sm'
      label={label ?? `${root.labels.removeRule} ${rule.index + 1}`}
      onPress={rule.remove}
    />
  );
});

export interface FilterAddRuleProps {
  children?: ReactNode;
  className?: string;
}

const FilterAddRule = forwardRef<HTMLButtonElement, FilterAddRuleProps>(function FilterAddRule(
  { children, className },
  ref,
) {
  const root = useFilter();
  if (!root) return null;
  return (
    <Button
      ref={ref}
      className={cx('rdk-filter__add-rule', className)}
      emphasis='ghost'
      size={root.size}
      startIcon={<IconPlus />}
      onPress={root.addRule}
      isDisabled={root.isDisabled || root.fields.length === 0}
    >
      {children ?? root.labels.addRule}
    </Button>
  );
});

export interface FilterCombinatorProps {
  className?: string;
}

const FilterCombinator = forwardRef<HTMLDivElement, FilterCombinatorProps>(function FilterCombinator(
  { className },
  ref,
) {
  const root = useFilter();
  if (!root) return null;
  return (
    <div
      ref={ref}
      {...part('rdk-filter__combinator', className)}
    >
      <SegmentedControl.Root
        aria-label={root.labels.combinator}
        size='sm'
        selectedKeys={[root.value.combinator]}
        onSelectionChange={(keys) => {
          const next = [...keys][0];
          if (next === 'and' || next === 'or') root.setCombinator(next);
        }}
      >
        <SegmentedControl.Item id='and'>{root.labels.and}</SegmentedControl.Item>
        <SegmentedControl.Item id='or'>{root.labels.or}</SegmentedControl.Item>
      </SegmentedControl.Root>
    </div>
  );
});

export interface FilterGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Default true: the combinator appears only when the group holds more than one rule. */
  showCombinator?: boolean;
  children?: ReactNode;
}

const FilterGroup = forwardRef<HTMLDivElement, FilterGroupProps>(function FilterGroup(
  { className, showCombinator = true, children, ...props },
  ref,
) {
  const root = useFilter();
  if (!root) return null;
  return (
    <div
      ref={ref}
      {...part('rdk-filter__group', className)}
      {...props}
    >
      {showCombinator && root.value.rules.length > 1 ? <FilterCombinator /> : null}
      <div {...part('rdk-filter__rules')}>{children}</div>
    </div>
  );
});

export interface FilterPillProps {
  index: number;
  className?: string;
}

const FilterPill = forwardRef<HTMLDivElement, FilterPillProps>(function FilterPill({ index, className }, ref) {
  const root = useFilter();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  if (!root) return null;
  const rule = root.value.rules[index];
  if (!rule) return null;
  const field = root.fields.find((entry) => entry.id === rule.field);
  const summary = filterRuleSummary(rule, field, root.labels);
  const editLabel = `${root.labels.edit}: ${summary}`;
  /*
   * Non-modal popovers do not contain focus, so React Aria does not restore focus to the trigger on
   * Escape the way a modal dialog does. Closing while focus is inside the panel (or left on the body
   * because the panel went away) puts focus back on the trigger; clicking another control keeps the
   * focus the pointer gave it.
   */
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setOpen(true);
      return;
    }
    const active = document.activeElement;
    const restore = active === null || active === document.body || (panelRef.current ? panelRef.current.contains(active) : false);
    setOpen(false);
    if (restore) triggerRef.current?.focus();
  };
  return (
    <div
      ref={ref}
      {...part('rdk-filter__pill', className)}
      role='listitem'
      data-field-type={field?.type}
    >
      <Popover.Trigger
        isOpen={open}
        onOpenChange={handleOpenChange}
      >
        <RACButton
          ref={triggerRef}
          {...part('rdk-filter__pill-edit')}
          data-rdk-focus='control'
          aria-label={editLabel}
        >
          <span {...part('rdk-filter__pill-label')}>{summary}</span>
        </RACButton>
        <Popover.Root
          placement='bottom start'
          offset={6}
          isNonModal
          shouldCloseOnInteractOutside={(element) => !element.closest('.rdk-popover')}
          className='rdk-filter__pill-popover'
        >
          <Popover.Panel
            className='rdk-filter__popover-panel'
            aria-label={editLabel}
          >
            <div
              ref={panelRef}
              {...part('rdk-filter__pill-editor')}
            >
              <FilterRule
                index={index}
                className='rdk-filter__editor-row'
              >
                <FilterField />
                <FilterOperator />
                <FilterValue />
                <FilterRemoveRule />
              </FilterRule>
            </div>
          </Popover.Panel>
        </Popover.Root>
      </Popover.Trigger>
      <CloseButton
        className='rdk-filter__pill-remove'
        size='sm'
        label={`${root.labels.remove}: ${summary}`}
        onPress={() => root.removeRule(index)}
      />
    </div>
  );
});

export interface FilterPillsProps {
  className?: string;
  children?: ReactNode;
}

const FilterPills = forwardRef<HTMLDivElement, FilterPillsProps>(function FilterPills(
  { className, children },
  ref,
) {
  const root = useFilter();
  if (!root) return null;
  return (
    <div
      ref={ref}
      {...part('rdk-filter__pills', className)}
      role='list'
      aria-label={root.labels.active}
    >
      {root.value.rules.map((_, index) => (
        <FilterPill
          key={index}
          index={index}
        />
      ))}
      {children}
    </div>
  );
});

export interface FilterBuilderProps {
  className?: string;
  /** Replaces the single-rule builder body when a product needs a custom new-rule editor. */
  children?: ReactNode;
}

const FilterBuilder = forwardRef<HTMLButtonElement, FilterBuilderProps>(function FilterBuilder(
  { className, children },
  ref,
) {
  const root = useFilter();
  const [open, setOpen] = useState(false);
  const [committed, setCommitted] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const draft = useMemo(() => createRule(root?.fields ?? []), [root?.fields]);
  if (!root) return null;
  if (!draft) return null;
  const target = committed ?? root.value.rules.length;
  const existing = root.value.rules[target];
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setOpen(true);
      return;
    }
    const active = document.activeElement;
    const restore = active === null || active === document.body || (panelRef.current ? panelRef.current.contains(active) : false);
    setCommitted(null);
    setOpen(false);
    if (restore) triggerRef.current?.focus();
  };
  const setTriggerRef = (node: HTMLButtonElement | null) => {
    triggerRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };
  return (
    <Popover.Trigger
      isOpen={open}
      onOpenChange={handleOpenChange}
    >
      <Button
        ref={setTriggerRef}
        className={cx('rdk-filter__add', className)}
        emphasis='outline'
        size={root.size}
        startIcon={<IconPlus />}
        aria-label={root.labels.builder}
        isDisabled={root.isDisabled}
      >
        {root.labels.add}
      </Button>
      <Popover.Root
        placement='bottom start'
        offset={6}
        isNonModal
        shouldCloseOnInteractOutside={(element) => !element.closest('.rdk-popover')}
        className='rdk-filter__builder-popover'
      >
        <Popover.Panel
          className='rdk-filter__popover-panel'
          aria-label={root.labels.builder}
        >
          <div
            ref={panelRef}
            {...part('rdk-filter__builder')}
          >
            {children ?? (
              <FilterRule
                index={target}
                rule={existing ? undefined : draft}
                onCommit={setCommitted}
                className='rdk-filter__editor-row'
              >
                <FilterField />
                <FilterOperator />
                <FilterValue />
                {existing ? <FilterRemoveRule /> : null}
              </FilterRule>
            )}
          </div>
        </Popover.Panel>
      </Popover.Root>
    </Popover.Trigger>
  );
});

export interface FilterBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Default true: the bar only shows AND/OR when a second rule makes the combinator meaningful. */
  showCombinator?: boolean;
  children?: ReactNode;
}

const FilterBar = forwardRef<HTMLDivElement, FilterBarProps>(function FilterBar(
  { className, showCombinator = true, children, ...props },
  ref,
) {
  const root = useFilter();
  if (!root) return null;
  return (
    <div
      ref={ref}
      {...part('rdk-filter__bar', className)}
      {...props}
    >
      {children ?? (
        <>
          {showCombinator && root.value.rules.length > 1 ? <FilterCombinator /> : null}
          <FilterPills />
          <FilterBuilder />
        </>
      )}
    </div>
  );
});

export const Filter = {
  Root: FilterRoot,
  Group: FilterGroup,
  Rule: FilterRule,
  Field: FilterField,
  Operator: FilterOperator,
  Value: FilterValue,
  AddRule: FilterAddRule,
  RemoveRule: FilterRemoveRule,
  Combinator: FilterCombinator,
  Bar: FilterBar,
  Pills: FilterPills,
  Pill: FilterPill,
  Builder: FilterBuilder,
};
