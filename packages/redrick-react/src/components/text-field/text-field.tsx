import {
  FieldError as RACFieldError,
  Input as RACInput,
  Label as RACLabel,
  Text as RACText,
  TextField as RACTextField,
  type FieldErrorProps,
  type InputProps,
  type LabelProps,
  type TextFieldProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import './text-field.css';

const Root = forwardRef<HTMLDivElement, TextFieldProps & { size?: ControlSize }>(function TextFieldRoot({ className, size = 'md', ...props }, ref) {
  return (
    <RACTextField
      ref={ref}
      className={(renderProps) => cx('rdk-field', typeof className === 'function' ? className(renderProps) : className)}
      data-size={size}
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function TextFieldLabel({ className, size = 'md', ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-field__label', className)}
      {...props}
    />
  );
});

const Control = forwardRef<HTMLInputElement, InputProps>(function TextFieldInput({ className, size = 'md', ...props }, ref) {
  return (
    <RACInput
      ref={ref}
      className={(renderProps) =>
        cx('rdk-field__control', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/** Description slot: RAC wires `aria-describedby` for us. */
const Description = forwardRef<HTMLElement, TextProps>(function TextFieldDescription({ className, size = 'md', ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-field__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function TextFieldError({ className, size = 'md', ...props }, ref) {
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

export const TextField = { Root, Label, Control, Description, Error };
export type { TextFieldProps };
