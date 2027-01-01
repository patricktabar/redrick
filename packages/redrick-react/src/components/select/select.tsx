import {
  Button as RACButton,
  FieldError as RACFieldError,
  Label as RACLabel,
  ListBox as RACListBox,
  ListBoxItem as RACListBoxItem,
  Select as RACSelect,
  SelectContext,
  SelectValue as RACSelectValue,
  Separator as RACSeparator,
  type ButtonProps,
  type FieldErrorProps,
  type LabelProps,
  type ListBoxItemProps,
  type ListBoxProps,
  type PopoverProps,
  type SelectProps,
  type SelectValueRenderProps,
} from 'react-aria-components';
import { forwardRef, useCallback, useContext, type HTMLAttributes, type MutableRefObject, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import type { ControlSize, FieldShape, FieldSurface } from '../../lib/types.ts';
import { FieldAxesProvider, fieldGlassAttr, useFieldAxes } from '../../lib/field-axes.tsx';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './select.css';
import { IconChevronDown } from '../../lib/icons.tsx';
import {
  MultiField,
  MultiLabel,
  MultiList,
  MultiPopover,
  MultiSelectRoot,
  MultiTags,
  MultiTrigger,
  useMultiSelect,
  type MultiSelectItem,
  type MultiSelectRootProps,
} from './multi-select.tsx';

export type SelectSize = ControlSize;

export type RedrickSelectProps =
  | (Omit<SelectProps<object>, 'selectionMode'> & {
      size?: ControlSize;
      shape?: FieldShape;
      surface?: FieldSurface;
      selectionMode?: 'single';
    })
  | (MultiSelectRootProps & {
      selectionMode: 'multiple';
      size?: ControlSize;
      shape?: FieldShape;
      surface?: FieldSurface;
      className?: string;
    });

const Root = forwardRef<HTMLDivElement, RedrickSelectProps>(function SelectRoot(props, ref) {
  const { size = 'md', shape = 'rounded', surface = 'solid' } = props;
  if (props.selectionMode === 'multiple') {
    const { selectionMode: _ignored, size: _size, shape: _shape, surface: _surface, ...multi } = props;
    return (
      <MultiSelectRoot
        ref={ref}
        size={size}
        shape={shape}
        surface={surface}
        {...multi}
      />
    );
  }
  const { className, size: _size, shape: _shape, surface: _surface, selectionMode: _ignored, ...props_ } = props;
  return (
    <FieldAxesProvider
      shape={shape}
      surface={surface}
    >
      <RACSelect
        ref={ref}
        data-rdk-part={markedName('rdk-select')}
        className={(renderProps) => {
          const resolved = typeof className === 'function' ? className(renderProps) : className;
          return cx('rdk-select', resolved);
        }}
        data-size={size}
        data-shape={shape}
        data-surface={surface}
        {...props_}
      />
    </FieldAxesProvider>
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function SelectLabel({ className, ...props }, ref) {
  const multi = useMultiSelect();
  if (multi) {
    return (
      <MultiLabel
        ref={ref}
        className={className}
        {...props}
      />
    );
  }
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-select__label')}
      className={cx('rdk-select__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Trigger = forwardRef<HTMLButtonElement, ButtonProps>(function SelectTrigger(
  { className, children, ...props },
  ref,
) {
  const multi = useMultiSelect();
  /*
   * React Aria marks the Select root `data-invalid` and leaves the trigger bare: its Button drops
   * `aria-invalid` in filterDOMProps because a button is not a form control to it. The validation state
   * is still on SelectContext, so the trigger reads it and writes both attributes on the node itself —
   * `data-invalid` for the border rule, `aria-invalid` for assistive tech, the pair TextField.Control
   * gets from RAC for free.
   */
  // ContextValue is a union of shapes; the Select props it carries are where `isInvalid` lives.
  const invalid = Boolean((useContext(SelectContext) as { isInvalid?: boolean } | null)?.isInvalid);
  const { surface } = useFieldAxes();
  const attach = useCallback(
    (node: HTMLButtonElement | null) => {
      if (node) {
        if (invalid) node.setAttribute('aria-invalid', 'true');
        else node.removeAttribute('aria-invalid');
      }
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as MutableRefObject<HTMLButtonElement | null>).current = node;
    },
    [invalid, ref],
  );
  if (multi) {
    return (
      <MultiTrigger
        ref={ref}
        className={typeof className === 'string' ? className : undefined}
        {...(props as object)}
      >
        {typeof children === 'function' ? undefined : children}
      </MultiTrigger>
    );
  }
  return (
    <RACButton
      ref={attach}
      data-rdk-sheen='true'
      {...fieldGlassAttr(surface)}
      data-rdk-part={markedName('rdk-select__trigger')}
      data-invalid={invalid ? 'true' : undefined}
      className={(renderProps) =>
        cx('rdk-select__trigger', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <>
          {typeof children === 'function' ? children(renderProps) : children}
          <span
            {...part('rdk-select__caret')}
            aria-hidden='true'
          >
            <IconChevronDown />
          </span>
        </>
      )}
    </RACButton>
  );
});

const Value = forwardRef<
  HTMLSpanElement,
  { className?: string; children?: ReactNode | ((values: SelectValueRenderProps<object>) => ReactNode) }
>(function SelectValue({ className, children, ...props }, ref) {
  return (
    <RACSelectValue
      ref={ref}
      data-rdk-part={markedName('rdk-select__value')}
      className={cx('rdk-select__value', className)}
      {...props}
    >
      {children ??
        (({ selectedText, state }) => selectedText || (state.selectedItems[0]?.props?.children as ReactNode))}
    </RACSelectValue>
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function SelectPopover({ className, ...props }, ref) {
  const multi = useMultiSelect();
  if (multi) {
    return (
      <MultiPopover
        ref={ref}
        className={typeof className === 'string' ? className : undefined}
        {...(props as { children?: ReactNode })}
      />
    );
  }
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      data-rdk-sheen='true'
      data-rdk-part={markedName('rdk-select__popover')}
      className={(renderProps) =>
        cx('rdk-select__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const List = forwardRef<HTMLDivElement, ListBoxProps<object>>(function SelectList({ className, ...props }, ref) {
  const multi = useMultiSelect();
  if (multi) {
    return (
      <MultiList
        ref={ref}
        className={typeof className === 'string' ? className : undefined}
        {...props}
      />
    );
  }
  return (
    <RACListBox
      ref={ref}
      data-rdk-part={markedName('rdk-select__list')}
      className={(renderProps) =>
        cx('rdk-select__list', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Item = forwardRef<HTMLDivElement, ListBoxItemProps>(function SelectItem(
  { className, children, textValue: textValueProp, ...props },
  ref,
) {
  // Plain text items get a textValue from their label; rich items must pass one explicitly so Select.Value and
  // typeahead show the plain name instead of the concatenated children.
  const textValue =
    textValueProp ?? (typeof children === 'string' || typeof children === 'number' ? String(children) : undefined);
  return (
    <RACListBoxItem
      ref={ref}
      textValue={textValue}
      data-rdk-part={markedName('rdk-select__item')}
      className={(renderProps) =>
        cx('rdk-select__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {/*
       * Two slots, not a pseudo-element: the label and any detail share the flexible one, the tick owns the fixed one. A
       * `::after` tick could not be ordered against a consumer's count, and a count painted on the left of the label reads
       * as part of the label.
       */}
      {/* RAC types the item's children as node-or-function; a function belongs to the list, not the row. */}
      <span {...part('rdk-select__item-content')}>{children as ReactNode}</span>
      <span
        {...part('rdk-select__item-tick')}
        aria-hidden='true'
      >
        ✓
      </span>
    </RACListBoxItem>
  );
});

/** A right-aligned detail on an option — a facet count, a size, a shortcut. Rendered before the tick. */
const ItemDetail = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function SelectItemDetail(
  { className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      {...part('rdk-select__item-detail')}
      className={cx('rdk-select__item-detail', className)}
      {...props}
    />
  );
});

const SectionSeparator = forwardRef<HTMLDivElement, { className?: string }>(function SelectSeparator(
  { className, ...props },
  ref,
) {
  return (
    <RACSeparator
      ref={ref}
      data-rdk-part={markedName('rdk-select__separator')}
      className={cx('rdk-select__separator', className)}
      {...props}
    />
  );
});

/**
 * The message under the trigger while the field is invalid.
 *
 * In the single root it is React Aria's `FieldError`: it renders only when `isInvalid`, and the Select
 * adds its id to the trigger's `aria-describedby`, so the message is announced through the control and
 * not as a stray alert. The multiple root is our own context, so it renders the same role by hand and
 * the trigger points `aria-describedby` at it.
 */
const Error = forwardRef<HTMLElement, FieldErrorProps>(function SelectError({ className, children, ...props }, ref) {
  const multi = useMultiSelect();
  if (multi) {
    if (!multi.isInvalid) return null;
    return (
      <span
        ref={ref}
        id={multi.errorId}
        data-rdk-part={markedName('rdk-select__error')}
        className={cx('rdk-select__error', typeof className === 'string' ? className : undefined)}
        {...(props as HTMLAttributes<HTMLSpanElement>)}
      >
        {typeof children === 'function' ? undefined : children}
      </span>
    );
  }
  return (
    <RACFieldError
      ref={ref}
      data-rdk-part={markedName('rdk-select__error')}
      className={(renderProps) =>
        cx('rdk-select__error', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {children}
    </RACFieldError>
  );
});

export const Select = {
  Root,
  Label,
  Field: MultiField,
  Tags: MultiTags,
  Trigger,
  Value,
  Error,
  Popover,
  List,
  Item,
  ItemDetail,
  Separator: SectionSeparator,
};
export type { SelectProps };
export type { MultiSelectItem };
export type { RedrickSelectProps as SelectRootProps };
