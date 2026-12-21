import { Button as RACButton, type ButtonProps } from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import { IconX } from '../../lib/icons.tsx';
import './close-button.css';

export interface CloseButtonProps extends Omit<ButtonProps, 'children'> {
  /** Accessible name. Defaults to "Close"; pass something more specific when there are several. */
  label?: string;
  size?: ControlSize;
  /** `ghost` sits on any surface; `solid` is for image previews and busy backgrounds. */
  variant?: 'ghost' | 'solid';
}

/**
 * The one dismiss control. A dialog corner, a dismissible tag, a banner, a toast and a sheet all need
 * the same thing: a real button, named for a screen reader, with a hit area bigger than its glyph.
 */
export const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(function CloseButton(
  { className, label = 'Close', size = 'md', variant = 'ghost', ...props },
  ref,
) {
  return (
    <RACButton
      ref={ref}
      aria-label={label}
      data-size={size}
      data-variant={variant}
      data-rdk-part={markedName('rdk-close-button')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-close-button', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      <IconX />
    </RACButton>
  );
});
