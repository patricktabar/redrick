import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import './masonry.css';

export interface MasonryProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Column count, or `auto` to fit `minColumnWidth`. */
  columns?: number | 'auto';
  minColumnWidth?: string;
  gap?: string;
}

/**
 * Cards of unequal height, packed into columns. CSS multi-column does the packing: the browser balances the
 * heights, and no JavaScript has to measure anything on resize.
 *
 * The trade is worth naming: **order flows down each column, not across rows.** If the reading order matters
 * (a ranking, a timeline), this is the wrong component — a grid is.
 */
const Masonry = forwardRef<HTMLDivElement, MasonryProps>(function Masonry(
  { className, children, columns = 'auto', minColumnWidth = '260px', gap = 'var(--rdk-space-300)', ...props },
  ref,
) {
  const style: CSSProperties =
    columns === 'auto'
      ? ({ columnWidth: minColumnWidth, columnGap: gap } as CSSProperties)
      : ({ columnCount: columns, columnGap: gap } as CSSProperties);

  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-masonry')}
      className={cx('rdk-masonry', className)}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
});

export interface MasonryItemProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** The wrapper that keeps a card from being split across two columns. */
const MasonryItem = forwardRef<HTMLDivElement, MasonryItemProps>(function MasonryItem({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-masonry__item')}
      className={cx('rdk-masonry__item', className)}
      {...props}
    />
  );
});

export { Masonry, MasonryItem };
