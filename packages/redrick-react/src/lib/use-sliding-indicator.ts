import { useEffect, useRef } from 'react';

export interface SlidingIndicatorOptions {
  /** The element the indicator lives in and is positioned against. */
  containerRef: React.RefObject<HTMLElement | null>;
  /**
   * The element that holds the items. Defaults to the container — pass a separate one when the container
   * also holds things that are not items (a "more" trigger, for instance).
   */
  listRef?: React.RefObject<HTMLElement | null>;
  /** How to find the selected item inside the list. */
  activeSelector?: string;
  /** Re-measure whenever this changes — usually the selected key. */
  dependency?: unknown;
  /** Read the axis from the list's `flex-direction`, or force one. */
  orientation?: 'auto' | 'horizontal' | 'vertical';
  /** Arabic or Hebrew reverse the inline axis; the caller says which way the content flows. */
  direction?: 'ltr' | 'rtl';
  /**
   * `scale` stretches the element to the item's size — perfect for a two-pixel underline, wrong for a
   * filled thumb: `scaleX` squashes the corner radius horizontally and the pill turns into a lemon.
   * `size` moves and resizes instead, so the corners stay round.
   */
  strategy?: 'scale' | 'size';
}

/**
 * One measured element behind a row of choices, moved with `translate` + `scale` instead of animating four
 * properties. Written for tabs, and used a second time by the segmented control — which is when an
 * abstraction stops being a guess.
 */
export function useSlidingIndicator<T extends HTMLElement = HTMLSpanElement>({
  containerRef,
  listRef,
  activeSelector = '[aria-selected="true"]',
  dependency,
  orientation = 'auto',
  direction: _direction = 'ltr',
  strategy = 'scale',
}: SlidingIndicatorOptions) {
  const indicatorRef = useRef<T | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const list = listRef?.current ?? container;
    const indicator = indicatorRef.current;
    if (!container || !list || !indicator) return;

    /*
     * A scrolling list moves its items without moving the indicator, so the indicator's frame of reference decides the
     * arithmetic: an indicator inside the scroller travels with the content and needs the scroll added back, one in a
     * non-scrolling bar is already in the bar's coordinates and must not have it added. The offset parent answers that
     * without a prop.
     */
    const scrollsWithContent = indicator.offsetParent === list;

    const measure = () => {
      const active = list.querySelector<HTMLElement>(activeSelector);
      if (!active) return;
      const containerRect = container.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      const listRect = list.getBoundingClientRect();
      /*
       * A scrolled-away tab has no marker to point at. Drawn anyway, the underline becomes a stray line at the edge of a
       * clipped box, which reads as a rendering fault rather than as "your tab is off to the right".
       */
      const visible =
        activeRect.right > listRect.left &&
        activeRect.left < listRect.right &&
        activeRect.bottom > listRect.top &&
        activeRect.top < listRect.bottom;
      indicator.style.opacity = visible ? '1' : '0';
      const axis =
        orientation === 'auto'
          ? getComputedStyle(list).flexDirection === 'column'
            ? 'vertical'
            : 'horizontal'
          : orientation;
      indicator.dataset.orientation = axis;

      if (axis === 'vertical') {
        const offset = activeRect.top - containerRect.top + (scrollsWithContent ? list.scrollTop : 0);
        indicator.style.transform =
          strategy === 'scale'
            ? `translateY(${offset}px) scaleY(${activeRect.height / containerRect.height})`
            : `translateY(${offset}px)`;
        if (strategy === 'size') indicator.style.blockSize = `${activeRect.height}px`;
        return;
      }

      /*
       * Physical coordinates, in both directions. The indicator is anchored at the physical left edge (see the
       * components' CSS), and RTL is already expressed by where the browser laid the items out — mirroring the
       * offset as well was a double negation that put the thumb on the opposite item.
       */
      const offset = activeRect.left - containerRect.left + (scrollsWithContent ? list.scrollLeft : 0);
      indicator.style.transform =
        strategy === 'scale'
          ? `translateX(${offset}px) scaleX(${activeRect.width / containerRect.width})`
          : `translateX(${offset}px)`;
      if (strategy === 'size') indicator.style.inlineSize = `${activeRect.width}px`;
    };

    // Twice: once now, once after layout settles — fonts and the item's own width land later than the
    // selection does, and a two-pixel overshoot on the indicator is visible.
    measure();
    const frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    observer.observe(indicator.parentElement ?? container);
    // Scrolling is not a resize: without this the underline stays where the tab used to be.
    list.addEventListener('scroll', measure, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      list.removeEventListener('scroll', measure);
    };
  }, [containerRef, listRef, activeSelector, dependency, orientation, _direction, strategy]);

  return indicatorRef;
}
