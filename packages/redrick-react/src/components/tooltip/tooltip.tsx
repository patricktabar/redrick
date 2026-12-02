import {
  OverlayArrow as RACArrow,
  Tooltip as RACTooltip,
  TooltipTrigger as RACTooltipTrigger,
  type TooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './tooltip.css';

/**
 * The trigger leaves a five-pixel gap — exactly the height of the caret — so the caret fills it instead of
 * being drawn on top of the control it points at.
 */
const Trigger = ({ offset = 5, ...props }: TooltipTriggerComponentProps) => (
  <RACTooltipTrigger offset={offset} {...props} />
);

export interface TooltipRootProps extends TooltipProps {
  /**
   * The arrow is on by default: a tooltip that floats with no anchor asks the reader to guess what it
   * describes. Turn it off for a tooltip pinned to a region rather than to a single control.
   */
  hideArrow?: boolean;
}

/** The default caret: a 10×5 wedge that points at the trigger and takes the tooltip's fill. */
function DefaultArrow() {
  return (
    <RACArrow className='rdk-tooltip__arrow'>
      <svg
        width='10'
        height='5'
        viewBox='0 0 10 5'
        aria-hidden='true'
      >
        <path d='M0 0 L5 5 L10 0 Z' />
      </svg>
    </RACArrow>
  );
}

const Root = forwardRef<HTMLDivElement, TooltipRootProps>(function TooltipRoot(
  { className, hideArrow = false, children, ...props },
  ref,
) {
  return (
    <RACTooltip
      ref={ref}
      className={(renderProps) =>
        cx('rdk-tooltip', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <>
          {hideArrow ? null : <DefaultArrow />}
          {typeof children === 'function' ? children(renderProps) : children}
        </>
      )}
    </RACTooltip>
  );
});

/** A caret of your own shape. It replaces the default one, and is still placed by React Aria. */
const Arrow = ({ children }: { children?: ReactNode }) => (
  <RACArrow className='rdk-tooltip__arrow'>{children}</RACArrow>
);

export const Tooltip = { Trigger, Root, Arrow };
export type { TooltipTriggerComponentProps };
