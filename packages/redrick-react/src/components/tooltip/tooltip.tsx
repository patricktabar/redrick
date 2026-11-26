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

const Trigger = RACTooltipTrigger;

const Root = forwardRef<HTMLDivElement, TooltipProps>(function TooltipRoot({ className, ...props }, ref) {
  return (
    <RACTooltip
      ref={ref}
      className={(renderProps) =>
        cx('rdk-tooltip', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/** Caret that tracks the trigger edge; RAC positions it through a CSS variable. */
const Arrow = ({ children }: { children?: ReactNode }) => (
  <RACArrow className="rdk-tooltip__arrow">{children}</RACArrow>
);

export const Tooltip = { Trigger, Root, Arrow };
export type { TooltipTriggerComponentProps };
