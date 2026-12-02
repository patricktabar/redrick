import {
  FieldError as RACFieldError,
  Label as RACLabel,
  Text as RACText,
  TextArea as RACTextArea,
  TextField as RACTextField,
  type FieldErrorProps,
  type LabelProps,
  type TextAreaProps,
  type TextFieldProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef, useState } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import { FieldStateProvider } from '../../lib/field-state.tsx';
import '../text-field/text-field.css';
import { TextField } from '../text-field/text-field.tsx';

const TextFieldCount = TextField.Count;
import './text-area.css';

const Root = forwardRef<HTMLDivElement, TextFieldProps & { size?: ControlSize }>(function TextAreaRoot(
  { className, size = 'md', onChange, value, defaultValue, maxLength, ...props },
  ref,
) {
  // The same mirror as TextField: the counter needs the length, and React Aria keeps it private.
  const [mirrored, setMirrored] = useState(String(defaultValue ?? ''));
  const current = String(value ?? mirrored);

  return (
    <FieldStateProvider
      value={{ filled: current.length > 0, clear: () => setMirrored(''), length: current.length, maxLength }}
    >
      <RACTextField
        ref={ref}
        className={(renderProps) =>
          cx('rdk-field', 'rdk-field--textarea', typeof className === 'function' ? className(renderProps) : className)
        }
        data-size={size}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        onChange={(next) => {
          setMirrored(next);
          onChange?.(next);
        }}
        {...props}
      />
    </FieldStateProvider>
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function TextAreaLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-field__label', className)}
      {...props}
    />
  );
});

const Control = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextAreaControl({ className, ...props }, ref) {
  return (
    <RACTextArea
      ref={ref}
      className={(renderProps) =>
        cx(
          'rdk-field__control',
          'rdk-field__control--multiline',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function TextAreaDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-field__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function TextAreaError({ className, ...props }, ref) {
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

export const TextArea = { Root, Label, Control, Description, Error, Count: TextFieldCount };
export type { TextFieldProps as TextAreaRootProps };
