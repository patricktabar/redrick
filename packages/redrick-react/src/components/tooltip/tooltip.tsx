import {
  OverlayArrow as RACArrow,
  Tooltip as RACTooltip,
  TooltipTrigger as RACTooltipTrigger,
  type TooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { Caret, CARET_SHAPES, type CaretShape } from '../../lib/caret.tsx';
import { cx } from '../../lib/cx.ts';
import './tooltip.css';

const Trigger = RACTooltipTrigger;

export interface TooltipRootProps extends TooltipProps {
  /**
   * The arrow is on by default: a tooltip that floats with no anchor asks the reader to guess what it
   * describes. Turn it off for a tooltip pinned to a region rather than to a single control.
   */
  hideArrow?: boolean;
  /**
   * `rounded` is two concave fillets and a rounded tip, which reads as part of the bubble; `wedge` is the plain
   * triangle — sharper and half the height, for dense chrome where ten pixels is a lot.
   */
  arrow?: CaretShape;
}

/** The default caret: it points at the trigger and takes the tooltip's fill. */
function DefaultArrow({ shape }: { shape: CaretShape }) {
  return (
    <RACArrow
      className='rdk-tooltip__arrow'
      data-shape={shape}
    >
      <Caret shape={shape} />
    </RACArrow>
  );
}

const Root = forwardRef<HTMLDivElement, TooltipRootProps>(function TooltipRoot(
  { className, hideArrow = false, arrow = 'rounded', children, ...props },
  ref,
) {
  return (
    <RACTooltip
      ref={ref}
      data-arrow={hideArrow ? 'none' : arrow}
      className={(renderProps) =>
        cx('rdk-tooltip', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <>
          {hideArrow ? null : <DefaultArrow shape={arrow} />}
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
