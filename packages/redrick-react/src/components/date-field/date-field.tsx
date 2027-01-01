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
import type { ControlSize, FieldShape, FieldSurface } from '../../lib/types.ts';
import { FieldAxesProvider, fieldGlassAttr, useFieldAxes } from '../../lib/field-axes.tsx';
import './date-field.css';

export interface DateFieldRootProps extends DateFieldProps<DateValue> {
  size?: ControlSize;
  /** `rounded` is the control corner; `pill` is the fully round capsule. */
  shape?: FieldShape;
  /** `solid` is the field fill; `glass` frosts a field that floats over content. */
  surface?: FieldSurface;
}

const Root = forwardRef<HTMLDivElement, DateFieldRootProps>(function DateFieldRoot(
  { className, size = 'md', shape = 'rounded', surface = 'solid', ...props },
  ref,
) {
  return (
    <FieldAxesProvider
      shape={shape}
      surface={surface}
    >
      <RACDateField
        ref={ref}
        data-rdk-part={markedName('rdk-date')}
        className={(renderProps) =>
          cx('rdk-date', typeof className === 'function' ? className(renderProps) : className)
        }
        data-size={size}
        data-shape={shape}
        data-surface={surface}
        {...props}
      />
    </FieldAxesProvider>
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
  const { surface } = useFieldAxes();
  return (
    <RACDateInput
      ref={ref}
      data-rdk-sheen='true'
      {...fieldGlassAttr(surface)}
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
  const { surface } = useFieldAxes();
  return (
    <RACGroup
      ref={ref}
      data-rdk-sheen='true'
      {...fieldGlassAttr(surface)}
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
