import { Switch as RACSwitch, type SwitchProps as RACSwitchProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import './switch.css';

export interface SwitchProps extends Omit<RACSwitchProps, 'children'> {
  children?: ReactNode;
  size?: ControlSize;
}

export const Switch = forwardRef<HTMLLabelElement, SwitchProps>(function Switch(
  { className, children, size = 'md', ...props },
  ref,
) {
  return (
    <RACSwitch
      ref={ref}
      data-size={size}
      data-rdk-part={markedName('rdk-switch')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-switch', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <span
        {...part('rdk-switch__track')}
        aria-hidden='true'
      >
        <span {...part('rdk-switch__thumb')} />
      </span>
      {children ? <span {...part('rdk-switch__label')}>{children}</span> : null}
    </RACSwitch>
  );
});
