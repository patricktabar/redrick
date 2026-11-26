import { Group as RACGroup, Toolbar as RACToolbar, type GroupProps, type ToolbarProps } from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './toolbar.css';

const Root = forwardRef<HTMLDivElement, ToolbarProps>(function ToolbarRoot({ className, ...props }, ref) {
  return (
    <RACToolbar
      ref={ref}
      className={(renderProps) =>
        cx('rdk-toolbar', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Group = forwardRef<HTMLDivElement, GroupProps>(function ToolbarGroup({ className, ...props }, ref) {
  return (
    <RACGroup
      ref={ref}
      className={(renderProps) =>
        cx('rdk-toolbar__group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Separator = forwardRef<HTMLDivElement, { className?: string }>(function ToolbarSeparator(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      role='separator'
      aria-orientation='vertical'
      className={cx('rdk-toolbar__separator', className)}
      {...props}
    />
  );
});

export const Toolbar = { Root, Group, Separator };
