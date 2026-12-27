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
import { markedName } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import './date-field.css';

const Root = forwardRef<HTMLDivElement, DateFieldProps<DateValue> & { size?: ControlSize }>(function DateFieldRoot(
  { className, size = 'md', ...props },
  ref,
) {
  return (
    <RACDateField
      ref={ref}
      data-rdk-part={markedName('rdk-date')}
      className={(renderProps) => cx('rdk-date', typeof className === 'function' ? className(renderProps) : className)}
      data-size={size}
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function DateFieldLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-date__label')}
      className={cx('rdk-date__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Input = forwardRef<HTMLDivElement, DateInputProps>(function DateFieldInput({ className, ...props }, ref) {
  return (
    <RACDateInput
      ref={ref}
      data-rdk-part={markedName('rdk-date__input')}
      className={(renderProps) =>
        cx('rdk-date__input', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Segment = forwardRef<HTMLDivElement, DateSegmentProps>(function DateFieldSegment({ className, ...props }, ref) {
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

const Group = forwardRef<HTMLDivElement, GroupProps>(function DateFieldGroup({ className, ...props }, ref) {
  return (
    <RACGroup
      ref={ref}
      data-rdk-part={markedName('rdk-date__group')}
      className={(renderProps) =>
        cx('rdk-date__group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function DateFieldDescription({ className, ...props }, ref) {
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

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function DateFieldError({ className, ...props }, ref) {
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

export const DateField = { Root, Label, Input, Segment, Group, Description, Error };
