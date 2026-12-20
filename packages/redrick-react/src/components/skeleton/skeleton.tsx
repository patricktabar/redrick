import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './skeleton.css';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of stacked lines; the last one is shortened. */
  lines?: number;
  width?: string;
  height?: string;
  radius?: 'sm' | 'md' | 'surface' | 'pill';
  /**
   * `circle` is the avatar placeholder: one block, as wide as it is tall. It is a different shape, not a
   * different radius — a rounded rectangle at 50% stops being a circle the moment it is not square.
   */
  shape?: 'line' | 'circle';
  /** Diameter of a circle. Ignored for lines, which take `width` and `height`. */
  size?: string;
}

/**
 * Placeholder for content that is loading. Decorative by default: it is hidden from assistive
 * technology, and the region that is loading should carry `aria-busy` instead.
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  {
    className,
    lines = 1,
    width,
    height,
    radius = 'sm',
    shape = 'line',
    size = 'calc(32px * var(--rdk-scale-space))',
    style,
    ...props
  },
  ref,
) {
  if (shape === 'circle') {
    return (
      <div
        ref={ref}
        aria-hidden='true'
        data-shape='circle'
        data-rdk-part={markedName('rdk-skeleton')}
        className={cx('rdk-skeleton', className)}
        style={{ inlineSize: size, blockSize: size, ...style }}
        {...props}
      >
        <div {...part('rdk-skeleton__line')} />
      </div>
    );
  }
  const block = (index: number) => (
    <div
      key={index}
      {...part('rdk-skeleton__line')}
      data-last={index === lines - 1 || undefined}
      style={{ inlineSize: width, blockSize: height, ...style }}
    />
  );

  return (
    <div
      ref={ref}
      aria-hidden='true'
      data-radius={radius}
      data-shape='line'
      data-rdk-part={markedName('rdk-skeleton')}
      className={cx('rdk-skeleton', className)}
      {...props}
    >
      {Array.from({ length: lines }, (_, i) => block(i))}
    </div>
  );
});
