import {
  Dialog as RACDialog,
  Heading as RACHeading,
  OverlayArrow as RACArrow,
  Popover as RACPopover,
  DialogTrigger as RACDialogTrigger,
  Text as RACText,
  type DialogProps,
  type HeadingProps,
  type PopoverProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { Caret, type CaretShape } from '../../lib/caret.tsx';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './popover.css';

const Trigger = RACDialogTrigger;

export interface PopoverRootProps extends PopoverProps {
  /** `solid` by default; `glass` frosts the panel for a popover that floats over content. */
  surface?: 'solid' | 'glass';
}

const Root = forwardRef<HTMLDivElement, PopoverRootProps>(function PopoverRoot(
  { className, surface = 'solid', ...props },
  ref,
) {
  return (
    <RACPopover
      ref={ref}
      data-rdk-sheen='true'
      data-rdk-part={markedName('rdk-popover')}
      className={(renderProps) =>
        cx(
          'rdk-popover',
          surface === 'glass' && 'rdk-surface-glass-thin',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    />
  );
});

/**
 * The pointer, and its placement is React Aria's: the same caret is rotated by `data-placement`, so a panel that
 * moves from below its trigger to above it does not change shape.
 */
const Arrow = ({ shape = 'rounded' }: { shape?: CaretShape } = {}) => (
  <RACArrow
    {...part('rdk-popover__arrow')}
    data-shape={shape}
  >
    <Caret shape={shape} />
  </RACArrow>
);

const Panel = forwardRef<HTMLDivElement, DialogProps>(function PopoverPanel({ className, ...props }, ref) {
  return (
    <RACDialog
      ref={ref}
      data-rdk-part={markedName('rdk-popover__panel')}
      data-rdk-focus='control'
      className={cx('rdk-popover__panel', className)}
      {...props}
    />
  );
});

const Title = forwardRef<HTMLHeadingElement, HeadingProps>(function PopoverTitle({ className, ...props }, ref) {
  return (
    <RACHeading
      ref={ref}
      slot='title'
      data-rdk-part={markedName('rdk-popover__title')}
      className={cx('rdk-popover__title', className)}
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function PopoverDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      data-rdk-part={markedName('rdk-popover__description')}
      className={cx('rdk-popover__description', className)}
      {...props}
    />
  );
});

export const Popover = { Trigger, Root, Arrow, Panel, Title, Description };
