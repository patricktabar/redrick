import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import './skeleton.css';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of stacked lines; the last one is shortened. */
  lines?: number;
  width?: string;
  height?: string;
  radius?: 'sm' | 'md' | 'surface' | 'pill';
}

/**
 * Placeholder for content that is loading. Decorative by default: it is hidden from assistive
 * technology, and the region that is loading should carry `aria-busy` instead.
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { className, lines = 1, width, height, radius = 'sm', style, ...props },
  ref,
) {
  const block = (index: number) => (
    <div
      key={index}
      className='rdk-skeleton__line'
      data-last={index === lines - 1 || undefined}
      style={{ inlineSize: width, blockSize: height, ...style }}
    />
  );

  return (
    <div
      ref={ref}
      aria-hidden='true'
      data-radius={radius}
      className={cx('rdk-skeleton', className)}
      {...props}
    >
      {Array.from({ length: lines }, (_, i) => block(i))}
    </div>
  );
});
