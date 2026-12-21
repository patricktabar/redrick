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
import { Children, forwardRef, isValidElement, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { CloseButton } from '../close-button/close-button.tsx';
import './dialog.css';

const Trigger = RACDialogTrigger;

export type DialogScrim = 'flat' | 'blend' | 'glass';

const Overlay = forwardRef<HTMLDivElement, ModalOverlayProps & { shade?: DialogScrim }>(function DialogOverlay(
  { className, shade = 'flat', ...props },
  ref,
) {
  return (
    <RACModal
      ref={ref}
      data-shade={shade}
      data-rdk-part={markedName('rdk-dialog__overlay')}
      className={(renderProps) =>
        cx('rdk-dialog__overlay', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl';

const Panel = forwardRef<
  HTMLDivElement,
  DialogProps & {
    dividers?: boolean;
    glass?: boolean;
    hideCloseButton?: boolean;
    /**
     * How much room the dialog claims. Widths are a ladder, not arbitrary numbers: a confirmation, a form,
     * a table and a full editor are four different jobs, and only the last one earns the viewport's width.
     */
    size?: DialogSize;
  }
>(function DialogPanel(
  { className, dividers = false, glass = false, hideCloseButton = false, size = 'md', children, ...props },
  ref,
) {
  // A dialog that brings its own Cancel button does not get a second close affordance in the corner:
  // two X's and a Cancel for one action is three ways to say the same thing.
  // The Cancel usually lives inside Footer, so the search has to look through the tree, not just the
  // panel's direct children.
  const containsClose = (node: React.ReactNode): boolean =>
    Children.toArray(node).some(
      (child) =>
        isValidElement(child) &&
        (child.type === Close || containsClose((child.props as { children?: React.ReactNode }).children)),
    );
  const hasOwnClose = typeof children !== 'function' && containsClose(children);
  const showClose = !hideCloseButton && !hasOwnClose;

  return (
    <RACDialog
      ref={ref}
      data-size={size}
      data-dividers={dividers ? 'true' : undefined}
      data-glass={glass ? 'true' : undefined}
      data-rdk-sheen={glass ? undefined : 'true'}
      data-close={showClose ? 'true' : 'false'}
      data-rdk-part={markedName('rdk-dialog__panel')}
      data-rdk-focus='control'
      className={cx('rdk-dialog__panel', className)}
      {...props}
    >
      {(renderProps) => (
        <>
          {typeof children === 'function' ? children(renderProps) : children}
          {showClose ? (
            // Last in the DOM so the first tab stop stays on the dialog's content, first in the eye.
            <CloseButton
              slot='close'
              {...part('rdk-dialog__close')}
              data-rdk-focus='control'
            />
          ) : null}
        </>
      )}
    </RACDialog>
  );
});

/** Title and description together, so a divider can sit under both rather than under one of them. */
const Header = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function DialogHeader(
  { className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-dialog__header')}
      className={cx('rdk-dialog__header', className)}
      {...props}
    />
  );
});

const Title = forwardRef<HTMLHeadingElement, HeadingProps>(function DialogTitle({ className, ...props }, ref) {
  return (
    <RACHeading
      ref={ref}
      slot='title'
      data-rdk-part={markedName('rdk-dialog__title')}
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
      data-rdk-part={markedName('rdk-dialog__description')}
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
      data-rdk-part={markedName('rdk-dialog__close-action')}
      data-rdk-focus='control'
      className={(renderProps) =>
        // Not `__close`: that class means the corner X and is positioned as such. This is a footer action.
        cx('rdk-dialog__close-action', typeof className === 'function' ? className(renderProps) : className)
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
      data-rdk-part={markedName('rdk-dialog__footer')}
      className={cx('rdk-dialog__footer', className)}
      {...props}
    />
  );
});

export const Dialog = { Trigger, Overlay, Panel, Header, Title, Description, Close, Footer };
export type { DialogTriggerProps };
