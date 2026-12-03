import { Group as RACGroup, Toolbar as RACToolbar, type GroupProps, type ToolbarProps } from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './toolbar.css';

export interface ToolbarRootProps extends ToolbarProps {
  /**
   * Floating mode: the bar leaves the page flow, lifts on a shadow and anchors to the bottom of the viewport.
   * It is the ActionBar pattern — a selection is made, and the actions arrive where the hand is.
   */
  floating?: boolean;
}

const Root = forwardRef<HTMLDivElement, ToolbarRootProps>(function ToolbarRoot(
  { className, floating = false, ...props },
  ref,
) {
  return (
    <RACToolbar
      ref={ref}
      className={(renderProps) =>
        cx(
          'rdk-toolbar',
          // React Aria filters unknown `data-*` off the toolbar, so the mode travels as a class.
          floating && 'rdk-toolbar--floating',
          typeof className === 'function' ? className(renderProps) : className,
        )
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
export type { ToolbarRootProps };
