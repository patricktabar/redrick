import {
  Button as RACButton,
  DateInput as RACDateInput,
  DateRangePicker as RACDateRangePicker,
  DateSegment as RACDateSegment,
  FieldError as RACFieldError,
  Group as RACGroup,
  Label as RACLabel,
  Popover as RACPopover,
  Text as RACText,
  type ButtonProps,
  type DateInputProps,
  type DateRangePickerProps,
  type DateSegmentProps,
  type FieldErrorProps,
  type GroupProps,
  type LabelProps,
  type PopoverProps,
  type TextProps,
} from 'react-aria-components';
import type { DateValue } from '@internationalized/date';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import '../date-field/date-field.css';
import '../date-picker/date-picker.css';
import './date-range-picker.css';

const Root = forwardRef<HTMLDivElement, DateRangePickerProps<DateValue>>(function DateRangePickerRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACDateRangePicker
      ref={ref}
      className={(renderProps) =>
        cx('rdk-datepicker', 'rdk-daterange', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function DateRangePickerLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-date__label', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function DateRangePickerGroup({ className, ...props }, ref) {
  return (
    <RACGroup
      ref={ref}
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

const StartInput = forwardRef<HTMLDivElement, DateInputProps>(function DateRangePickerStart(
  { className, ...props },
  ref,
) {
  return (
    <RACDateInput
      ref={ref}
      slot='start'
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

const EndInput = forwardRef<HTMLDivElement, DateInputProps>(function DateRangePickerEnd({ className, ...props }, ref) {
  return (
    <RACDateInput
      ref={ref}
      slot='end'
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

const Segment = forwardRef<HTMLDivElement, DateSegmentProps>(function DateRangePickerSegment(
  { className, ...props },
  ref,
) {
  return (
    <RACDateSegment
      ref={ref}
      className={(renderProps) =>
        cx('rdk-date__segment', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const ButtonSlot = forwardRef<HTMLButtonElement, ButtonProps>(function DateRangePickerButton(
  { className, ...props },
  ref,
) {
  return (
    <RACButton
      ref={ref}
      className={(renderProps) =>
        cx('rdk-datepicker__button', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <svg
        viewBox='0 0 16 16'
        width='14'
        height='14'
        fill='none'
        stroke='currentColor'
        strokeWidth='1.4'
        aria-hidden='true'
      >
        <rect
          x='2.5'
          y='3.5'
          width='11'
          height='10'
          rx='1.5'
        />
        <path
          d='M2.5 7h11M5.5 2v3M10.5 2v3'
          strokeLinecap='round'
        />
      </svg>
    </RACButton>
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function DateRangePickerPopover({ className, ...props }, ref) {
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      className={(renderProps) =>
        cx('rdk-datepicker__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function DateRangePickerDescription(
  { className, ...props },
  ref,
) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-date__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function DateRangePickerError({ className, ...props }, ref) {
  return (
    <RACFieldError
      ref={ref}
      className={(renderProps) =>
        cx('rdk-date__error', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const DateRangePicker = {
  Root,
  Label,
  Group,
  StartInput,
  EndInput,
  Segment,
  Button: ButtonSlot,
  Popover,
  Description,
  Error,
};
