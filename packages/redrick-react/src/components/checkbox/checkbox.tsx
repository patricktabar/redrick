import {
  Checkbox as RACCheckbox,
  CheckboxGroup as RACCheckboxGroup,
  type CheckboxGroupProps,
  type CheckboxProps as RACCheckboxProps,
  type CheckboxRenderProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import './checkbox.css';

export interface CheckboxProps extends Omit<RACCheckboxProps, 'children'> {
  children?: ReactNode | ((renderProps: CheckboxRenderProps) => ReactNode);
  size?: 'sm' | 'md';
}

const Box = () => (
  <span
    className='rdk-checkbox__box'
    aria-hidden='true'
  />
);

export const Checkbox = forwardRef<HTMLLabelElement, CheckboxProps & { size?: ControlSize }>(function Checkbox(
  { className, children, size = 'md', ...props },
  ref,
) {
  return (
    <RACCheckbox
      ref={ref}
      data-size={size}
      className={(renderProps) =>
        cx('rdk-checkbox', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <>
          <Box />
          {typeof children === 'function' ? children(renderProps) : children}
        </>
      )}
    </RACCheckbox>
  );
});

export interface CheckboxGroupProps2 extends CheckboxGroupProps {
  children?: ReactNode;
}

export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps2>(function CheckboxGroup(
  { className, children, ...props },
  ref,
) {
  return (
    <RACCheckboxGroup
      ref={ref}
      className={(renderProps) =>
        cx('rdk-checkbox-group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {children}
    </RACCheckboxGroup>
  );
});
