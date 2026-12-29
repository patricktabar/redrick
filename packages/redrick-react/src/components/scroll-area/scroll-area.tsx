import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './scroll-area.css';

export const SCROLL_AREA_ORIENTATIONS = ['vertical', 'horizontal', 'both'] as const;
export const SCROLL_AREA_VARIANTS = ['default', 'overlay'] as const;
/** Which edges dissolve. `y` and `x` fade both ends of the axis; the single letters fade one edge. */
export const SCROLL_AREA_FADES = ['none', 'y', 'x', 't', 'b', 's', 'e'] as const;
/** When the overlay bar hides. `never` keeps it on screen. */
export const SCROLL_AREA_AUTO_HIDE = ['leave', 'never', 'scroll', 'move'] as const;

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** Maximum height before the viewport scrolls; any CSS length. */
  maxHeight?: string;
  orientation?: (typeof SCROLL_AREA_ORIENTATIONS)[number];
  /**
   * `default` thins and tints the native scrollbar, so wheel, touch, keyboard and find-in-page keep working
   * without a library. `overlay` draws the bar over the content and lets it fade — it costs a dependency and is
   * for panels and sidebars, not for every list.
   */
  variant?: (typeof SCROLL_AREA_VARIANTS)[number];
  /** When the overlay bar hides (default `leave`: it fades once the pointer leaves the area). */
  autoHide?: (typeof SCROLL_AREA_AUTO_HIDE)[number];
  /** A mask that dissolves the content at the edges, so a cut-off line does not read as the end of the list. */
  fade?: (typeof SCROLL_AREA_FADES)[number];
  /** How deep the fade runs. Defaults to 12% of the box, capped so tall panes stay subtle. */
  fadeSize?: string;
}

/**
 * A scroll container. Two bars, one component.
 *
 * The default keeps the native scrollbar and only tints it: it is the cheapest thing that still scrolls, and it
 * is what most surfaces should use. The overlay variant hands the bar to OverlayScrollbars so it can sit above
 * the content and fade out — the difference is visible in a sidebar and invisible in a table, which is why both
 * exist instead of one replacing the other.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  {
    className,
    children,
    maxHeight,
    orientation = 'vertical',
    variant = 'default',
    autoHide = 'leave',
    fade = 'none',
    fadeSize,
    style,
    ...props
  },
  ref,
) {
  const shared = {
    'data-rdk-part': markedName('rdk-scroll-area'),
    'data-orientation': orientation,
    'data-fade': fade === 'none' ? undefined : fade,
    className: cx('rdk-scroll-area', variant === 'overlay' && 'rdk-scroll-area--overlay', className),
    style: {
      maxHeight,
      ...(fadeSize ? ({ '--rdk-scroll-fade': fadeSize } as Record<string, string>) : null),
      ...style,
    },
    ...props,
  } as const;

  if (variant === 'overlay') {
    return (
      <OverlayScrollbarsComponent
        ref={ref as never}
        element='div'
        options={{
          scrollbars: {
            /* OverlayScrollbars v2 takes the class name itself; `os-theme-rdk` is the theme rule in scroll-area.css. */
            theme: 'os-theme-rdk',
            autoHide,
            autoHideDelay: 400,
            clickScroll: true,
          },
          overflow: {
            x: orientation === 'horizontal' || orientation === 'both' ? 'scroll' : 'hidden',
            y: orientation === 'vertical' || orientation === 'both' ? 'scroll' : 'hidden',
          },
        }}
        {...shared}
      >
        {children}
      </OverlayScrollbarsComponent>
    );
  }

  return (
    <div
      ref={ref}
      {...shared}
    >
      <div {...part('rdk-scroll-area__viewport')}>{children}</div>
    </div>
  );
});
