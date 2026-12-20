import { Group as RACGroup, Toolbar as RACToolbar, type GroupProps, type ToolbarProps } from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import './toolbar.css';

export interface ToolbarRootProps extends ToolbarProps {
  /**
   * Floating mode: the bar leaves the page flow, lifts on a shadow and anchors to the bottom of the viewport.
   * It is the ActionBar pattern — a selection is made, and the actions arrive where the hand is.
   */
  floating?: boolean;
  /**
   * The floating bar's corner, from the system's ladder: `rounded` is `--rdk-radius-lg`, the same as a card
   * or a popover; `pill` is the fully round shape, for two or three short actions.
   */
  shape?: 'rounded' | 'pill';
  /**
   * `solid` is the system surface; `glass` frosts the bar so the page shows through as motion and colour.
   * Only meaningful for `floating` — a bar in the page flow has nothing behind it.
   */
  surface?: 'solid' | 'glass';
}

const Root = forwardRef<HTMLDivElement, ToolbarRootProps>(function ToolbarRoot(
  { className, floating = false, shape = 'rounded', surface = 'solid', ...props },
  ref,
) {
  return (
    <RACToolbar
      ref={ref}
      data-rdk-part={markedName('rdk-toolbar')}
      className={(renderProps) =>
        cx(
          'rdk-toolbar',
          // React Aria filters unknown `data-*` off the toolbar, so the mode travels as a class.
          floating && 'rdk-toolbar--floating',
          floating && shape === 'pill' && 'rdk-toolbar--floating-pill',
          floating && surface === 'glass' && 'rdk-surface-glass-thin',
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
      data-rdk-part={markedName('rdk-toolbar__group')}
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
      data-rdk-part={markedName('rdk-toolbar__separator')}
      className={cx('rdk-toolbar__separator', className)}
      {...props}
    />
  );
});

export const Toolbar = { Root, Group, Separator };
