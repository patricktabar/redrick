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
import './dialog.css';

const Trigger = RACDialogTrigger;

const Overlay = forwardRef<HTMLDivElement, ModalOverlayProps>(function DialogOverlay({ className, ...props }, ref) {
  return (
    <RACModal
      ref={ref}
      className={(renderProps) =>
        cx('rdk-dialog__overlay', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Panel = forwardRef<HTMLDivElement, DialogProps>(function DialogPanel({ className, ...props }, ref) {
  return (
    <RACDialog
      ref={ref}
      className={cx('rdk-dialog__panel', className)}
      {...props}
    />
  );
});

const Title = forwardRef<HTMLHeadingElement, HeadingProps>(function DialogTitle({ className, ...props }, ref) {
  return (
    <RACHeading
      ref={ref}
      slot='title'
      className={cx('rdk-dialog__title', className)}
      {...props}
    />
  );
});

const Description = forwardRef<HTMLElement, TextProps>(function DialogDescription({ className, ...props }, ref) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-dialog__description', className)}
      {...props}
    />
  );
});

const Close = forwardRef<HTMLButtonElement, ButtonProps>(function DialogClose({ className, ...props }, ref) {
  return (
    <RACButton
      ref={ref}
      slot='close'
      className={(renderProps) =>
        cx('rdk-dialog__close', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

/** Action row pinned to the bottom of the panel. */
const Footer = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function DialogFooter(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cx('rdk-dialog__footer', className)}
      {...props}
    />
  );
});

export const Dialog = { Trigger, Overlay, Panel, Title, Description, Close, Footer };
export type { DialogTriggerProps };
