import { Separator as RACSeparator, type SeparatorProps } from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './separator.css';

export interface RedrickSeparatorProps extends SeparatorProps {
  variant?: 'subtle' | 'strong';
}

export const Separator = forwardRef<HTMLDivElement, RedrickSeparatorProps>(function Separator(
  { className, variant = 'subtle', ...props },
  ref,
) {
  return (
    <RACSeparator
      ref={ref}
      data-variant={variant}
      className={cx('rdk-separator', className)}
      {...props}
    />
  );
});
