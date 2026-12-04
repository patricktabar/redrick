import type { CSSProperties } from 'react';
import { cx } from '../../lib/cx.ts';
import './pattern.css';

export type PatternVariant = 'grid' | 'dots' | 'checkers' | 'stripes' | 'noise';

export interface PatternProps {
  variant: PatternVariant;
  /** Tile size in pixels. The texture's *scale*, not its density — every variant honours the same number. */
  size?: number;
  /** `subtle` sits behind text; `strong` is for an empty state or a hero band. */
  intensity?: 'subtle' | 'strong';
  className?: string;
  style?: CSSProperties;
}

/**
 * A tiled background, drawn with gradients so it costs no image request and follows the theme.
 *
 * Always `aria-hidden`: a texture is decoration. If a surface needs a pattern to be understood, the pattern
 * is the wrong tool — that is a chart, or an illustration.
 */
export function Pattern({ variant, size = 16, intensity = 'subtle', className, style }: PatternProps) {
  return (
    <div
      aria-hidden='true'
      className={cx('rdk-pattern', `rdk-pattern--${variant}`, `rdk-pattern--${intensity}`, className)}
      style={{ ...style, '--rdk-pattern-size': `${size}px` } as CSSProperties}
    />
  );
}
