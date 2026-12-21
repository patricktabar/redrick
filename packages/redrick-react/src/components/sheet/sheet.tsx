import {
  Button as RACButton,
  Dialog as RACDialog,
  DialogTrigger as RACDialogTrigger,
  Heading as RACHeading,
  Modal as RACModal,
  Text as RACText,
  type ButtonProps,
  type DialogProps,
  type DialogTriggerProps,
  type HeadingProps,
  type ModalOverlayProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import './sheet.css';

export type SheetSide = 'right' | 'left' | 'bottom';

const Trigger = RACDialogTrigger;

const Overlay = forwardRef<HTMLDivElement, ModalOverlayProps & { side?: SheetSide }>(function SheetOverlay(
  { className, side = 'right', ...props },
  ref,
) {
  return (
    <RACModal
      ref={ref}
      data-side={side}
      data-rdk-part={markedName('rdk-sheet__overlay')}
      className={(renderProps) =>
        cx('rdk-sheet__overlay', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export interface SheetPanelProps extends DialogProps {
  /** `solid` by default; `glass` frosts the panel over the page it slides across. */
  surface?: 'solid' | 'glass';
}

const Panel = forwardRef<HTMLDivElement, SheetPanelProps>(function SheetPanel(
  { className, surface = 'solid', ...props },
  ref,
) {
  return (
    <RACDialog
      ref={ref}
      data-rdk-part={markedName('rdk-sheet__panel')}
      className={cx('rdk-sheet__panel', surface === 'glass' && 'rdk-surface-glass', className)}
      {...props}
    />
  );
});

const Header = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function SheetHeader(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-sheet__header')}
      className={cx('rdk-sheet__header', className)}
      {...props}
    />
  );
});

const Title = forwardRef<HTMLHeadingElement, HeadingProps>(function SheetTitle({ className, ...props }, ref) {
  return (
    <RACHeading
      ref={ref}
      slot='title'
      data-rdk-part={markedName('rdk-sheet__title')}
      className={cx('rdk-sheet__title', className)}
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function SheetDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      data-rdk-part={markedName('rdk-sheet__description')}
      className={cx('rdk-sheet__description', className)}
      {...props}
    />
  );
});

const Close = forwardRef<HTMLButtonElement, ButtonProps>(function SheetClose({ className, ...props }, ref) {
  return (
    <RACButton
      ref={ref}
      slot='close'
      data-rdk-part={markedName('rdk-sheet__close')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-sheet__close', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Footer = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function SheetFooter(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-sheet__footer')}
      className={cx('rdk-sheet__footer', className)}
      {...props}
    />
  );
});

export const Sheet = { Trigger, Overlay, Panel, Header, Title, Description, Close, Footer };
export type { DialogTriggerProps };
