import { useCallback, useSyncExternalStore } from 'react';

/**
 * Our four widths, in one place. They are not tokens because a breakpoint is not a value a stylesheet reads —
 * media queries cannot take a custom property — so they live here and the CSS repeats the same numbers.
 */
export const BREAKPOINTS = {
  compact: 640,
  medium: 768,
  wide: 1024,
  xwide: 1280,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

/**
 * A media query as state, through `useSyncExternalStore`: one listener per query, no state that drifts from the
 * browser, and a server snapshot that answers `false` instead of throwing.
 *
 * `matchMedia` is absent in older test environments and in some embedded webviews, so the fallback is a closed
 * shop rather than a crash: the query answers false and the listener does nothing.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(query).matches;
  }, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/**
 * True when the viewport is at least the named width. The one honest use of a breakpoint in JavaScript is a
 * decision CSS cannot make: render a `Sheet` instead of a `Dialog`, a bottom bar instead of a sidebar.
 *
 * Prefer a container query for anything that is really about the space a component has — an app inside a panel
 * is not a phone. This hook answers about the viewport, because that is the question its name asks.
 */
export function useBreakpoint(at: Breakpoint): boolean {
  return useMediaQuery(`(min-width: ${BREAKPOINTS[at]}px)`);
}
