import type { ReactNode } from 'react';
import './story-grid.css';

/**
 * The shared shape of a variant story: one row per variant, a caption in its own column, and a token
 * gap between samples.
 *
 * Variant stories used to each invent their own grid, and one of them wrote `var(--rdk-space-500)` —
 * a step the space scale does not ship — so the gap fell back to `normal` (zero) and a caption sat
 * against the spinners of the row below. Going through one helper means a new variant story cannot
 * miss the gap, and the caption column keeps the samples aligned whatever the label length.
 */
export function VariantGrid({ children }: { children: ReactNode }) {
  return <div className='rdk-story-grid'>{children}</div>;
}

export interface VariantRowProps {
  /** The label for the row: the variant name, or what the row is showing. */
  caption: ReactNode;
  /** The samples, laid out in a row with a token gap. */
  children: ReactNode;
}

export function VariantRow({ caption, children }: VariantRowProps) {
  return (
    <div className='rdk-story-grid__row'>
      <span className='rdk-story-grid__caption'>{caption}</span>
      <div className='rdk-story-grid__samples'>{children}</div>
    </div>
  );
}
