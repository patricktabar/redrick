import {
  Radio as RACRadio,
  RadioGroup as RACRadioGroup,
  type RadioGroupProps,
  type RadioProps as RACRadioProps,
  type RadioRenderProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import './radio.css';

export interface RadioProps extends Omit<RACRadioProps, 'children'> {
  children?: ReactNode | ((renderProps: RadioRenderProps) => ReactNode);
  size?: 'sm' | 'md';
}

export const Radio = forwardRef<HTMLLabelElement, RadioProps & { size?: ControlSize }>(function Radio(
  { className, children, size = 'md', ...props },
  ref,
) {
  return (
    <RACRadio
      ref={ref}
      data-size={size}
      className={(renderProps) => cx('rdk-radio', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    >
      {(renderProps) => (
        <>
          <span
            className='rdk-radio__circle'
            aria-hidden='true'
          />
          {typeof children === 'function' ? children(renderProps) : children}
        </>
      )}
    </RACRadio>
  );
});

export interface RadioGroupWrapperProps extends RadioGroupProps {
  children?: ReactNode;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupWrapperProps>(function RadioGroup(
  { className, children, ...props },
  ref,
) {
  return (
    <RACRadioGroup
      ref={ref}
      className={(renderProps) =>
        cx('rdk-radio-group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {children}
    </RACRadioGroup>
  );
});
