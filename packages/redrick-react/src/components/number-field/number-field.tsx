import {
  Button as RACButton,
  FieldError as RACFieldError,
  Group as RACGroup,
  Input as RACInput,
  Label as RACLabel,
  NumberField as RACNumberField,
  Text as RACText,
  type ButtonProps,
  type FieldErrorProps,
  type GroupProps,
  type InputProps,
  type LabelProps,
  type NumberFieldProps as RACNumberFieldProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import type { ControlSize, FieldShape, FieldSurface } from '../../lib/types.ts';
import { FieldAxesProvider, fieldGlassAttr, useFieldAxes } from '../../lib/field-axes.tsx';
import './number-field.css';

export interface NumberFieldProps extends RACNumberFieldProps {
  size?: ControlSize;
  /** `rounded` is the control corner; `pill` is the fully round capsule. */
  shape?: FieldShape;
  /** `solid` is the field fill; `glass` frosts a field that floats over content. */
  surface?: FieldSurface;
}

const Root = forwardRef<HTMLDivElement, NumberFieldProps>(function NumberFieldRoot(
  { className, size = 'md', shape = 'rounded', surface = 'solid', ...props },
  ref,
) {
  return (
    <FieldAxesProvider
      shape={shape}
      surface={surface}
    >
      <RACNumberField
        ref={ref}
        data-rdk-part={markedName('rdk-field')}
        className={(renderProps) =>
          cx('rdk-field', 'rdk-number', typeof className === 'function' ? className(renderProps) : className)
        }
        data-size={size}
        data-shape={shape}
        data-surface={surface}
        {...props}
      />
    </FieldAxesProvider>
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function NumberFieldLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-field__label')}
      className={cx('rdk-field__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function NumberFieldGroup({ className, ...props }, ref) {
  const { surface } = useFieldAxes();
  return (
    <RACGroup
      ref={ref}
      data-rdk-sheen='true'
      {...fieldGlassAttr(surface)}
      data-rdk-part={markedName('rdk-number__group')}
      className={(renderProps) =>
        cx('rdk-number__group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Input = forwardRef<HTMLInputElement, InputProps>(function NumberFieldInput({ className, ...props }, ref) {
  return (
    <RACInput
      ref={ref}
      data-rdk-part={markedName('rdk-number__input')}
      className={(renderProps) =>
        cx('rdk-number__input', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/**
 * The two steppers are the same button with a different reactor slot. React Aria needs the slot to
 * know which end it drives; without it the component throws "a slot prop is required".
 */
const makeStepper = (slot: 'increment' | 'decrement') =>
  forwardRef<HTMLButtonElement, ButtonProps>(function NumberFieldStepper({ className, slot: slotProp, ...props }, ref) {
    return (
      <RACButton
        ref={ref}
        slot={slotProp ?? slot}
        data-rdk-part={markedName('rdk-number__stepper')}
        className={(renderProps) =>
          cx('rdk-number__stepper', typeof className === 'function' ? className(renderProps) : className)
        }
        {...props}
      />
    );
  });

const Increment = makeStepper('increment');
const Decrement = makeStepper('decrement');

const Description = forwardRef<HTMLElement, TextProps>(function NumberFieldDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      data-rdk-part={markedName('rdk-field__hint')}
      className={cx('rdk-field__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function NumberFieldError({ className, ...props }, ref) {
  return (
    <RACFieldError
      ref={ref}
      data-rdk-part={markedName('rdk-field__error')}
      className={(renderProps) =>
        cx('rdk-field__error', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const NumberField = { Root, Label, Group, Input, Increment, Decrement, Description, Error };
