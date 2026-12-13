import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './scroll-area.css';

export const SCROLL_AREA_ORIENTATIONS = ['vertical', 'horizontal', 'both'] as const;

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** Maximum height before the viewport scrolls; any CSS length. */
  maxHeight?: string;
  orientation?: (typeof SCROLL_AREA_ORIENTATIONS)[number];
}

/**
 * Styled scroll container. The scrollbar is thinned and tinted with tokens rather than replaced,
 * so wheel, touch, keyboard and find-in-page keep working without a JS scrollbar library.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { className, children, maxHeight, orientation = 'vertical', style, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-orientation={orientation}
      className={cx('rdk-scroll-area', className)}
      style={{ maxHeight, ...style }}
      {...props}
    >
      <div className='rdk-scroll-area__viewport'>{children}</div>
    </div>
  );
});
