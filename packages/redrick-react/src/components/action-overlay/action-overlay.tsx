import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Toolbar as RACToolbar, type ToolbarProps } from 'react-aria-components';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './action-overlay.css';

export const ACTION_OVERLAY_SHAPES = ['rounded', 'pill', 'square'] as const;
export type ActionOverlayShape = (typeof ACTION_OVERLAY_SHAPES)[number];

export interface ActionOverlayRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The child the actions sit over: media, an `Avatar`, `Tile`, `Card` or `Attachment`. */
  children?: ReactNode;
  /**
   * How the wrapper clips its child and the action layer: `rounded` follows the surface radius,
   * `pill` is fully round for circular media and avatars, `square` clips none.
   */
  shape?: ActionOverlayShape;
  /** Drop the wash behind the actions, leaving only the controls over the child. */
  transparent?: boolean;
  /**
   * Whether the wrapper itself is a tab stop. It defaults to true so an overlay over non-interactive
   * media is still reachable by keyboard; pass false when the wrapped child is already a focusable
   * control, whose focus still reveals the actions through `:focus-within`.
   */
  focusable?: boolean;
}

export interface ActionOverlayActionsProps extends ToolbarProps {
  /** Accessible name of the action toolbar. Defaults to "Actions". */
  label?: string;
}

const Root = forwardRef<HTMLDivElement, ActionOverlayRootProps>(function ActionOverlayRoot(
  { className, shape = 'rounded', transparent = false, focusable = true, tabIndex, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...part('rdk-action-overlay', className)}
      data-shape={shape}
      data-transparent={transparent ? '' : undefined}
      data-rdk-focus='container'
      tabIndex={focusable ? (tabIndex ?? 0) : tabIndex}
      {...props}
    >
      {children}
    </div>
  );
});

const Actions = forwardRef<HTMLDivElement, ActionOverlayActionsProps>(function ActionOverlayActions(
  { className, label = 'Actions', ...props },
  ref,
) {
  return (
    <RACToolbar
      ref={ref}
      aria-label={label}
      data-rdk-part={markedName('rdk-action-overlay__actions')}
      className={(renderProps) =>
        cx('rdk-action-overlay__actions', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

Root.displayName = 'ActionOverlay';
Actions.displayName = 'ActionOverlay.Actions';

type ActionOverlayComponent = typeof Root & {
  Root: typeof Root;
  Actions: typeof Actions;
};

/**
 * A wrapper that reveals an action toolbar over its child on hover and when focus is inside it, and
 * keeps it visible on coarse pointers. `<ActionOverlay>` is the root; `ActionOverlay.Root` is the same
 * part under the family part graph and `ActionOverlay.Actions` is the toolbar slot.
 */
export const ActionOverlay = Object.assign(Root, { Actions }) as ActionOverlayComponent;
/*
 * A non-enumerable alias: Storybook's public-name walk recurses over every uppercase property, and an
 * enumerable `Root` pointing at the component itself overflows the stack for every story in the docs.
 */
Object.defineProperty(ActionOverlay, 'Root', { value: Root, enumerable: false });
