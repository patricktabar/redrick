import {
  cloneElement,
  forwardRef,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../lib/cx.ts';
import { part } from '../../lib/part.ts';
import './icon.css';

export const ICON_SIZES = ['sm', 'md', 'lg', 'xl'] as const;
export type IconSize = (typeof ICON_SIZES)[number];
export const ICON_TONES = ['neutral', 'accent', 'danger', 'success', 'warning'] as const;
export type IconTone = (typeof ICON_TONES)[number];
export const ICON_INKS = ['inherit', 'muted', 'subtle'] as const;
export type IconInk = (typeof ICON_INKS)[number];

export interface IconProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'color'> {
  /** Role size from `--rdk-icon-size-*`: `md` is the control default. */
  size?: IconSize;
  /** Semantic colour role; omit to inherit the surrounding ink. */
  tone?: IconTone;
  /** Ink role when there is no semantic tone: `inherit` (85% of currentColor, default), `muted`, `subtle`. */
  ink?: IconInk;
  /** Accessible name; omit for decorative icons, which are hidden from assistive technology. */
  label?: string;
  /** The glyph element (e.g. a Lucide icon from `@patricktabar/redrick-react/icons`). */
  children: ReactNode;
}

/**
 * Wraps a glyph with the family's size, tone and ink roles and the `rdk-icon` part.
 * Sizes and colours come from tokens, so apps never write the internal class by hand.
 */
export const Icon = forwardRef<HTMLElement, IconProps>(function Icon(
  { size = 'md', tone, ink = 'inherit', label, className, children, ...props },
  ref,
) {
  if (!isValidElement(children)) return null;
  return cloneElement(children as ReactElement<Record<string, unknown>>, {
    ref,
    ...props,
    ...part('rdk-icon', cx(className)),
    'data-size': size,
    'data-tone': tone,
    'data-ink': ink,
    'aria-hidden': label ? undefined : true,
    'aria-label': label,
    role: label ? 'img' : undefined,
    focusable: 'false',
  });
});
