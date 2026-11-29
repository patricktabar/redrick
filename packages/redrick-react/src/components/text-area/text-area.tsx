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
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import '../text-field/text-field.css';
import './text-area.css';

const Root = forwardRef<HTMLDivElement, TextFieldProps & { size?: ControlSize }>(function TextAreaRoot({ className, size = 'md', ...props }, ref) {
  return (
    <RACTextField
      ref={ref}
      className={(renderProps) =>
        cx('rdk-field', 'rdk-field--textarea', typeof className === 'function' ? className(renderProps) : className)
      }
      data-size={size}
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function TextAreaLabel({ className, size = 'md', ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      className={cx('rdk-field__label', className)}
      {...props}
    />
  );
});

const Control = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextAreaControl({ className, size = 'md', ...props }, ref) {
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

const Description = forwardRef<HTMLElement, TextProps>(function TextAreaDescription({ className, size = 'md', ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-field__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function TextAreaError({ className, size = 'md', ...props }, ref) {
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

export const TextArea = { Root, Label, Control, Description, Error };
export type { TextFieldProps as TextAreaRootProps };
