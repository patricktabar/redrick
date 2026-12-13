import { Keyboard as RACKeyboard } from 'react-aria-components';
import { forwardRef, type ComponentProps } from 'react';
import { cx } from '../../lib/cx.ts';
import './keyboard.css';

export const KEYBOARD_SIZES = ['sm', 'md'] as const;

export interface RedrickKeyboardProps extends Omit<ComponentProps<typeof RACKeyboard>, 'className'> {
  className?: string;
  size?: (typeof KEYBOARD_SIZES)[number];
}

/** Renders a key or shortcut, styled as a keycap. */
export const Keyboard = forwardRef<HTMLElement, RedrickKeyboardProps>(function Keyboard(
  { className, size = 'md', ...props },
  ref,
) {
  return (
    <RACKeyboard
      ref={ref}
      data-size={size}
      className={cx('rdk-kbd', className)}
      {...props}
    />
  );
});
