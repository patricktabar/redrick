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
  type NumberFieldProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import './number-field.css';

const Root = forwardRef<HTMLDivElement, NumberFieldProps & { size?: ControlSize }>(function NumberFieldRoot({ className, size = 'md', ...props }, ref) {
  return (
    <RACNumberField
      ref={ref}
      className={(renderProps) =>
        cx('rdk-field', 'rdk-number', typeof className === 'function' ? className(renderProps) : className)
      }
      data-size={size}
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function NumberFieldLabel({ className, size = 'md', ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-field__label', className)}
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function NumberFieldGroup({ className, size = 'md', ...props }, ref) {
  return (
    <RACGroup
      ref={ref}
      className={(renderProps) =>
        cx('rdk-number__group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Input = forwardRef<HTMLInputElement, InputProps>(function NumberFieldInput({ className, size = 'md', ...props }, ref) {
  return (
    <RACInput
      ref={ref}
      className={(renderProps) =>
        cx('rdk-number__input', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Stepper = forwardRef<HTMLButtonElement, ButtonProps>(function NumberFieldStepper({ className, size = 'md', ...props }, ref) {
  return (
    <RACButton
      ref={ref}
      className={(renderProps) =>
        cx('rdk-number__stepper', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function NumberFieldDescription({ className, size = 'md', ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-field__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function NumberFieldError({ className, size = 'md', ...props }, ref) {
  return (
    <RACFieldError
      ref={ref}
      className={(renderProps) =>
        cx('rdk-field__error', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const NumberField = { Root, Label, Group, Input, Increment: Stepper, Decrement: Stepper, Description, Error };
export type { NumberFieldProps };
