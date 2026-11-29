import {
  DateField as RACDateField,
  DateInput as RACDateInput,
  DateSegment as RACDateSegment,
  FieldError as RACFieldError,
  Group as RACGroup,
  Label as RACLabel,
  Text as RACText,
  type DateFieldProps,
  type DateInputProps,
  type DateSegmentProps,
  type FieldErrorProps,
  type GroupProps,
  type LabelProps,
  type TextProps,
} from 'react-aria-components';
import type { DateValue } from '@internationalized/date';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import './date-field.css';

const Root = forwardRef<HTMLDivElement, DateFieldProps<DateValue> & { size?: ControlSize }>(function DateFieldRoot(
  { className, size = 'md', ...props },
  ref,
) {
  return (
    <RACDateField
      ref={ref}
      className={(renderProps) => cx('rdk-date', typeof className === 'function' ? className(renderProps) : className)}
      data-size={size}
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function DateFieldLabel({ className, size = 'md', ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-date__label', className)}
      {...props}
    />
  );
});

const Input = forwardRef<HTMLDivElement, DateInputProps>(function DateFieldInput({ className, size = 'md', ...props }, ref) {
  return (
    <RACDateInput
      ref={ref}
      className={(renderProps) =>
        cx('rdk-date__input', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Segment = forwardRef<HTMLDivElement, DateSegmentProps>(function DateFieldSegment({ className, size = 'md', ...props }, ref) {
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

const Group = forwardRef<HTMLDivElement, GroupProps>(function DateFieldGroup({ className, size = 'md', ...props }, ref) {
  return (
    <RACGroup
      ref={ref}
      className={(renderProps) =>
        cx('rdk-date__group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function DateFieldDescription({ className, size = 'md', ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-date__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function DateFieldError({ className, size = 'md', ...props }, ref) {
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

export const DateField = { Root, Label, Input, Segment, Group, Description, Error };
