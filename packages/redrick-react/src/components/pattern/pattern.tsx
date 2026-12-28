import type { CSSProperties } from 'react';
import { part } from '../../lib/part.ts';
import './pattern.css';

/**
 * Every texture the family ships. The array is the source of truth and the type is derived from it, so the
 * Storybook select, the docs table and the union cannot drift apart.
 */
export const PATTERN_VARIANTS = [
  'grid',
  'dots',
  'polka-dots',
  'checkers',
  'tiny-checkers',
  'stripes',
  'noise',
  'texture',
  'graph-paper',
  'diagonal-lines',
  'diagonal-stripes',
  'squares',
  'plus',
  'hideout',
  'hexagons',
  'rain',
  'bank-note',
  'eyes',
] as const;

export type PatternVariant = (typeof PATTERN_VARIANTS)[number];

export const PATTERN_INTENSITIES = ['subtle', 'strong'] as const;
export type PatternIntensity = (typeof PATTERN_INTENSITIES)[number];

export interface PatternProps {
  variant: PatternVariant;
  /** Tile size in pixels. The texture's *scale*, not its density — every variant honours the same number. */
  size?: number;
  /** `subtle` sits behind text; `strong` is for an empty state or a hero band. */
  intensity?: PatternIntensity;
  className?: string;
  style?: CSSProperties;
}

/**
 * A tiled background. Three textures are gradients (`grid`, `dots`, `checkers`); the rest are an SVG mask —
 * filled shapes for the patterned ones, and fractal noise for `noise` — painted with the same ink token. No
 * image request either way, and the ink follows the scheme.
 *
 * Always `aria-hidden`: a texture is decoration. If a surface needs a pattern to be understood, the pattern is
 * the wrong tool — that is a chart, or an illustration.
 */
export function Pattern({ variant, size = 16, intensity = 'subtle', className, style }: PatternProps) {
  return (
    <div
      aria-hidden='true'
      {...part('rdk-pattern', `rdk-pattern--${variant}`, `rdk-pattern--${intensity}`, className)}
      style={{ ...style, '--rdk-pattern-size': `${size}px` } as CSSProperties}
    />
  );
}
