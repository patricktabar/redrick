import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './grid.css';

export const GRID_GAPS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
export type GridGap = (typeof GRID_GAPS)[number];

export const GRID_ALIGN = ['stretch', 'start', 'center'] as const;
export type GridAlign = (typeof GRID_ALIGN)[number];

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The narrowest a column may be: the grid fits as many as it can and shares the rest. `14rem` holds a two-line
   * label without breaking a word; `280px` is a card, `180px` a tile.
   */
  minColumn?: string;
  /** A ceiling on the column count, for containers wide enough to make `minColumn` a lie. */
  maxColumns?: number;
  /** An exact count, for the cases that must not reflow. It overrides both of the others. */
  columns?: number;
  gap?: GridGap;
  align?: GridAlign;
  children?: ReactNode;
}

/**
 * As many columns as fit, equal widths, one gap — the layout every product re-writes by hand.
 *
 * It is not CSS `columns`: that flows content down one column and then the next, putting the visual order out of
 * step with the tab order and letting the browser decide the heights. A grid keeps the order you wrote, aligns
 * the rows, and is the only one of the two that can say "cards of 280px, as many as fit".
 */
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  {
    className,
    minColumn = '14rem',
    maxColumns,
    columns,
    gap = 'md',
    align = 'stretch',
    style,
    children,
    ...props
  },
  ref,
) {
  const variables = {
    '--rdk-grid-min': minColumn,
    ...(maxColumns ? { '--rdk-grid-max': String(maxColumns) } : null),
    ...(columns ? { '--rdk-grid-columns': String(columns) } : null),
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={cx('rdk-grid', className)}
      data-gap={gap}
      data-align={align}
      data-fixed={columns ? '' : undefined}
      data-capped={!columns && maxColumns ? '' : undefined}
      style={{ ...variables, ...style }}
      {...props}
    >
      {children}
    </div>
  );
});

Grid.displayName = 'Grid';
