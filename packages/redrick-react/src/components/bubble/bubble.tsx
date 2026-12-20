import type { HTMLAttributes, ReactNode } from 'react';
import { part } from '../../lib/part.ts';
import './bubble.css';

export type BubbleVariant = 'default' | 'muted' | 'tint' | 'outline' | 'danger' | 'ghost';

export interface BubbleProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** `end` is the reader's own side, which follows the writing direction — in RTL it is the left. */
  align?: 'start' | 'end';
  /**
   * `default` for the other speaker, `tint` for the reader, `muted` for a fold, `outline` when the thread
   * sits on a coloured page, `danger` for a failed turn, `ghost` when the content is a document and the
   * frame would only add noise.
   */
  variant?: BubbleVariant;
  /** A markdown reply needs the full width; a two-word answer at 80% is a lone word on a wide line. */
  fullWidth?: boolean;
}

/**
 * The box around one spoken turn.
 *
 * It is geometry and colour only: no avatar, no name, no time. Those belong to `Message`, which places the
 * bubble among them — a bubble with a name inside it makes every thread repeat the sender on each line.
 */
export function Bubble({
  children,
  align = 'start',
  variant = 'default',
  fullWidth,
  className,
  ...props
}: BubbleProps) {
  return (
    <div
      {...part('rdk-bubble', className)}
      data-align={align}
      data-variant={variant}
      data-full-width={fullWidth ? '' : undefined}
      {...props}
    >
      {children}
    </div>
  );
}
