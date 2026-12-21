import {
  Checkbox as RACCheckbox,
  CheckboxGroup as RACCheckboxGroup,
  type CheckboxGroupProps,
  type CheckboxProps as RACCheckboxProps,
  type CheckboxRenderProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import './checkbox.css';

export interface CheckboxProps extends Omit<RACCheckboxProps, 'children'> {
  children?: ReactNode | ((renderProps: CheckboxRenderProps) => ReactNode);
  size?: ControlSize;
}

const Box = () => (
  <span
    {...part('rdk-checkbox__box')}
    aria-hidden='true'
  />
);

export const Checkbox = forwardRef<HTMLLabelElement, CheckboxProps>(function Checkbox(
  { className, children, size = 'md', ...props },
  ref,
) {
  return (
    <RACCheckbox
      ref={ref}
      data-size={size}
      data-rdk-part={markedName('rdk-checkbox')}
      data-rdk-focus='control'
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
      data-rdk-part={markedName('rdk-checkbox-group')}
      className={(renderProps) =>
        cx('rdk-checkbox-group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {children}
    </RACCheckboxGroup>
  );
});
