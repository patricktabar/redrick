import {
  Button as RACButton,
  DateInput as RACDateInput,
  DatePicker as RACDatePicker,
  DateSegment as RACDateSegment,
  FieldError as RACFieldError,
  Group as RACGroup,
  Label as RACLabel,
  Popover as RACPopover,
  Text as RACText,
  type ButtonProps,
  type DateInputProps,
  type DatePickerProps,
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
import './date-picker.css';

const Root = forwardRef<HTMLDivElement, DatePickerProps<DateValue>>(function DatePickerRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACDatePicker
      ref={ref}
      className={(renderProps) =>
        cx('rdk-datepicker', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function DatePickerLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-date__label', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function DatePickerGroup({ className, ...props }, ref) {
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

const Input = forwardRef<HTMLDivElement, DateInputProps>(function DatePickerInput({ className, ...props }, ref) {
  return (
    <RACDateInput
      ref={ref}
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

const Segment = forwardRef<HTMLDivElement, DateSegmentProps>(function DatePickerSegment({ className, ...props }, ref) {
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

const ButtonSlot = forwardRef<HTMLButtonElement, ButtonProps>(function DatePickerButton({ className, ...props }, ref) {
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

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function DatePickerPopover({ className, ...props }, ref) {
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

const Description = forwardRef<HTMLElement, TextProps>(function DatePickerDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-date__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function DatePickerError({ className, ...props }, ref) {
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

export const DatePicker = { Root, Label, Group, Input, Segment, Button: ButtonSlot, Popover, Description, Error };
