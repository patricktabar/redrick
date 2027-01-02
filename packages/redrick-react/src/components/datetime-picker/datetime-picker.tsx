import {
  Button as RACButton,
  DateInput as RACDateInput,
  DatePicker as RACDatePicker,
  DateRangePicker as RACDateRangePicker,
  DateSegment as RACDateSegment,
  FieldError as RACFieldError,
  Group as RACGroup,
  Label as RACLabel,
  Text as RACText,
  type ButtonProps,
  type DateInputProps,
  type DatePickerProps,
  type DateRangePickerProps,
  type DateSegmentProps,
  type FieldErrorProps,
  type GroupProps,
  type LabelProps,
  type PopoverProps,
  type TextProps,
} from 'react-aria-components';
import type { DateValue } from '@internationalized/date';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { ControlSize } from '../../lib/types.ts';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './datetime-picker.css';
import { IconCalendar } from '../../lib/icons.tsx';

/** Smallest time unit the field shows. `second` adds the seconds segment. */
export type DateTimePickerGranularity = 'hour' | 'minute' | 'second';

interface DateTimePickerBaseProps {
  /** Control ladder: 28 / 32 / 40. */
  size?: ControlSize;
  /**
   * Smallest unit displayed. Defaults to `minute`: the field always carries a time, and `second`
   * opts into the seconds segment.
   */
  granularity?: DateTimePickerGranularity;
  /** `12` or `24` hour clock; by default the locale decides. */
  hourCycle?: 12 | 24;
  className?: string;
}

/** One date and time value. */
export type DateTimePickerSingleProps = Omit<
  DatePickerProps<DateValue>,
  'className' | 'granularity' | 'hourCycle'
> &
  DateTimePickerBaseProps & {
    selectionMode?: 'single';
  };

/** A start and end date-time pair. */
export type DateTimePickerRangeProps = Omit<
  DateRangePickerProps<DateValue>,
  'className' | 'granularity' | 'hourCycle'
> &
  DateTimePickerBaseProps & {
    selectionMode: 'range';
  };

export type DateTimePickerRootProps = DateTimePickerSingleProps | DateTimePickerRangeProps;

const Root = forwardRef<HTMLDivElement, DateTimePickerRootProps>(function DateTimePickerRoot(
  { className, size = 'md', granularity = 'minute', selectionMode = 'single', ...props },
  ref,
) {
  if (selectionMode === 'range') {
    const rangeProps = props as Omit<DateRangePickerProps<DateValue>, 'className' | 'granularity'>;
    return (
      <RACDateRangePicker
        ref={ref}
        data-size={size}
        data-selection-mode='range'
        data-rdk-part={markedName('rdk-datetime')}
        className={cx('rdk-datetime', className)}
        granularity={granularity}
        {...rangeProps}
      />
    );
  }

  const singleProps = props as Omit<DatePickerProps<DateValue>, 'className' | 'granularity'>;
  return (
    <RACDatePicker
      ref={ref}
      data-size={size}
      data-selection-mode='single'
      data-rdk-part={markedName('rdk-datetime')}
      className={cx('rdk-datetime', className)}
      granularity={granularity}
      {...singleProps}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function DateTimePickerLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-date__label')}
      className={cx('rdk-date__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function DateTimePickerGroup({ className, ...props }, ref) {
  return (
    <RACGroup
      ref={ref}
      data-rdk-part={markedName('rdk-date__group')}
      className={(renderProps) =>
        cx(
          'rdk-date__group',
          'rdk-datepicker__group',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

const Input = forwardRef<HTMLDivElement, DateInputProps>(function DateTimePickerInput({ className, ...props }, ref) {
  return (
    <RACDateInput
      ref={ref}
      data-rdk-part={markedName('rdk-date__input')}
      className={(renderProps) =>
        cx(
          'rdk-date__input',
          'rdk-datepicker__input',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

const StartInput = forwardRef<HTMLDivElement, DateInputProps>(function DateTimePickerStartInput(
  { className, ...props },
  ref,
) {
  return (
    <RACDateInput
      ref={ref}
      slot='start'
      data-rdk-part={markedName('rdk-date__input')}
      className={(renderProps) =>
        cx(
          'rdk-date__input',
          'rdk-datepicker__input',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

const EndInput = forwardRef<HTMLDivElement, DateInputProps>(function DateTimePickerEndInput(
  { className, ...props },
  ref,
) {
  return (
    <RACDateInput
      ref={ref}
      slot='end'
      data-rdk-part={markedName('rdk-date__input')}
      className={(renderProps) =>
        cx(
          'rdk-date__input',
          'rdk-datepicker__input',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

const Separator = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<'span'>>(function DateTimePickerSeparator(
  { className, children, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      {...part('rdk-datetime__separator', className)}
      aria-hidden='true'
      {...props}
    >
      {children ?? '–'}
    </span>
  );
});

const Segment = forwardRef<HTMLDivElement, DateSegmentProps>(function DateTimePickerSegment({ className, ...props }, ref) {
  return (
    <RACDateSegment
      ref={ref}
      data-rdk-part={markedName('rdk-date__segment')}
      className={(renderProps) =>
        cx('rdk-date__segment', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const ButtonSlot = forwardRef<HTMLButtonElement, ButtonProps>(function DateTimePickerButton({ className, ...props }, ref) {
  return (
    <RACButton
      ref={ref}
      data-rdk-part={markedName('rdk-datepicker__button')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-datepicker__button', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <IconCalendar />
    </RACButton>
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function DateTimePickerPopover({ className, ...props }, ref) {
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      data-rdk-part={markedName('rdk-datepicker__popover')}
      className={(renderProps) =>
        cx('rdk-datepicker__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function DateTimePickerDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      data-rdk-part={markedName('rdk-date__hint')}
      className={cx('rdk-date__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function DateTimePickerError({ className, ...props }, ref) {
  return (
    <RACFieldError
      ref={ref}
      data-rdk-part={markedName('rdk-date__error')}
      className={(renderProps) =>
        cx('rdk-date__error', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const DateTimePicker = {
  Root,
  Label,
  Group,
  Input,
  StartInput,
  Separator,
  EndInput,
  Segment,
  Button: ButtonSlot,
  Popover,
  Description,
  Error,
};
