import { Button as RACButton, Dialog, DialogTrigger, Popover, type Placement } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconInfo } from '../../lib/icons.tsx';
import './contextual-help.css';

export interface ContextualHelpProps {
  /** What the help is about. Shown as the popover's heading. */
  title: ReactNode;
  /** The explanation. Prose, not a tooltip: it may be a sentence or three. */
  children: ReactNode;
  /** A link to the full documentation. */
  link?: ReactNode;
  placement?: Placement;
  /** Accessible name for the trigger; "Help" by default. */
  label?: string;
  className?: string;
}

/**
 * The question mark beside a label that needs one. It is a dialog, not a tooltip: the content is focusable,
 * it can hold a link, and it does not disappear because the pointer moved half a pixel.
 */
export const ContextualHelp = forwardRef<HTMLDivElement, ContextualHelpProps>(function ContextualHelp(
  { title, children, link, placement = 'bottom start', label = 'Help', className },
  ref,
) {
  return (
    <DialogTrigger>
      <RACButton
        data-rdk-part={markedName('rdk-contextual-help__trigger')}
        data-rdk-focus='control'
        className={cx('rdk-contextual-help__trigger', className)}
        aria-label={label}
      >
        <IconInfo />
      </RACButton>
      <Popover
        placement={placement}
        {...part('rdk-contextual-help')}
        offset={6}
      >
        <Dialog
          ref={ref}
          {...part('rdk-contextual-help__dialog')}
        >
          <p {...part('rdk-contextual-help__title')}>{title}</p>
          <div {...part('rdk-contextual-help__body')}>{children}</div>
          {link ? <div {...part('rdk-contextual-help__link')}>{link}</div> : null}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
});
