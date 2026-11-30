import { Switch as RACSwitch, type SwitchProps as RACSwitchProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import type { ControlSize } from '../../lib/types.ts';
import './switch.css';

export interface SwitchProps extends Omit<RACSwitchProps, 'children'> {
  children?: ReactNode;
  size?: 'sm' | 'md';
}

export const Switch = forwardRef<HTMLLabelElement, SwitchProps & { size?: ControlSize }>(function Switch(
  { className, children, size = 'md', ...props },
  ref,
) {
  return (
    <RACSwitch
      ref={ref}
      data-size={size}
      className={(renderProps) =>
        cx('rdk-switch', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <span
        className='rdk-switch__track'
        aria-hidden='true'
      >
        <span className='rdk-switch__thumb' />
      </span>
      {children ? <span className='rdk-switch__label'>{children}</span> : null}
    </RACSwitch>
  );
});
