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
import { markedName } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import { FieldStateProvider } from '../../lib/field-state.tsx';
import '../text-field/text-field.css';
import { TextField } from '../text-field/text-field.tsx';

const TextFieldCount = TextField.Count;
import './text-area.css';

export interface TextAreaRootProps extends TextFieldProps {
  size?: ControlSize;
  /**
   * Grows with its content instead of scrolling in a fixed box.
   *
   * It is `field-sizing: content` where the engine has it — no measuring, no resize observer, no reflow on every
   * keystroke. Where it does not, the field keeps its `rows` and scrolls: a textarea that cannot grow is still a
   * working textarea, and a JavaScript grower is a layout thrash nobody asked for.
   */
  autoResize?: boolean;
}

const Root = forwardRef<HTMLDivElement, TextAreaRootProps>(function TextAreaRoot(
  { className, size = 'md', autoResize = false, onChange, value, defaultValue, maxLength, ...props },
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
        data-rdk-part={markedName('rdk-field')}
        className={(renderProps) =>
          cx('rdk-field', 'rdk-field--textarea', typeof className === 'function' ? className(renderProps) : className)
        }
        data-size={size}
        data-auto-resize={autoResize ? '' : undefined}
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
      data-rdk-part={markedName('rdk-field__label')}
      className={cx('rdk-field__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Control = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextAreaControl({ className, ...props }, ref) {
  return (
    <RACTextArea
      ref={ref}
      data-rdk-sheen='true'
      data-rdk-part={markedName('rdk-field__control')}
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
      data-rdk-part={markedName('rdk-field__hint')}
      className={cx('rdk-field__hint', className)}
      {...props}
    />
  );
});

const Error = forwardRef<HTMLDivElement, FieldErrorProps>(function TextAreaError({ className, ...props }, ref) {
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

export const TextArea = { Root, Label, Control, Description, Error, Count: TextFieldCount };
