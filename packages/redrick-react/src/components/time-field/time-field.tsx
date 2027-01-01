import {
  DateInput as RACDateInput,
  DateSegment as RACDateSegment,
  FieldError as RACFieldError,
  Group as RACGroup,
  Label as RACLabel,
  Text as RACText,
  TimeField as RACTimeField,
  type DateInputProps,
  type DateSegmentProps,
  type FieldErrorProps,
  type GroupProps,
  type LabelProps,
  type TextProps,
  type TimeFieldProps as RACTimeFieldProps,
} from 'react-aria-components';
import type { Time } from '@internationalized/date';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import type { FieldShape, FieldSurface } from '../../lib/types.ts';
import { FieldAxesProvider, fieldGlassAttr, useFieldAxes } from '../../lib/field-axes.tsx';
import './time-field.css';

export interface TimeFieldRootProps extends RACTimeFieldProps<Time> {
  /** `rounded` is the control corner; `pill` is the fully round capsule. */
  shape?: FieldShape;
  /** `solid` is the field fill; `glass` frosts a field that floats over content. */
  surface?: FieldSurface;
}

const Root = forwardRef<HTMLDivElement, TimeFieldRootProps>(function TimeFieldRoot(
  { className, shape = 'rounded', surface = 'solid', ...props },
  ref,
) {
  return (
    <FieldAxesProvider
      shape={shape}
      surface={surface}
    >
      <RACTimeField
        ref={ref}
        data-rdk-part={markedName('rdk-date')}
        className={(renderProps) =>
          cx('rdk-date', 'rdk-time', typeof className === 'function' ? className(renderProps) : className)
        }
        data-shape={shape}
        data-surface={surface}
        {...props}
      />
    </FieldAxesProvider>
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function TimeFieldLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-date__label')}
      className={cx('rdk-date__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Input = forwardRef<HTMLDivElement, DateInputProps>(function TimeFieldInput({ className, ...props }, ref) {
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

const Segment = forwardRef<HTMLDivElement, DateSegmentProps>(function TimeFieldSegment({ className, ...props }, ref) {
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

const Group = forwardRef<HTMLDivElement, GroupProps>(function TimeFieldGroup({ className, ...props }, ref) {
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

const Description = forwardRef<HTMLElement, TextProps>(function TimeFieldDescription({ className, ...props }, ref) {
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

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function TimeFieldError({ className, ...props }, ref) {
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

export const TimeField = { Root, Label, Input, Segment, Group, Description, Error };
