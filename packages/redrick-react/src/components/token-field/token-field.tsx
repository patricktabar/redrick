import {
  Label as RACLabel,
  Token as RACToken,
  TokenField as RACTokenField,
  TokenInput as RACTokenInput,
  type LabelProps,
  type TokenFieldProps,
  type TokenInputProps,
  type TokenProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import './token-field.css';

const Root = forwardRef<HTMLDivElement, TokenFieldProps & { size?: ControlSize }>(function TokenFieldRoot(
  { className, size = 'md', ...props },
  ref,
) {
  return (
    <RACTokenField
      ref={ref}
      data-rdk-part={markedName('rdk-token-field')}
      className={(renderProps) =>
        cx('rdk-token-field', typeof className === 'function' ? className(renderProps) : className)
      }
      data-size={size}
      {...props}
    />
  );
});

const Label = forwardRef<HTMLLabelElement, LabelProps>(function TokenFieldLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-token-field__label')}
      className={cx('rdk-token-field__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

const Input = forwardRef<HTMLInputElement, TokenInputProps>(function TokenFieldInput({ className, ...props }, ref) {
  return (
    <RACTokenInput
      ref={ref}
      data-rdk-sheen='true'
      data-rdk-part={markedName('rdk-token-field__input')}
      data-rdk-focus='container'
      className={(renderProps) =>
        cx('rdk-token-field__input', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Token = forwardRef<HTMLDivElement, TokenProps>(function TokenFieldToken({ className, ...props }, ref) {
  return (
    <RACToken
      ref={ref}
      data-rdk-part={markedName('rdk-token-field__token')}
      className={(renderProps) =>
        cx('rdk-token-field__token', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const TokenField = { Root, Label, Input, Token };
