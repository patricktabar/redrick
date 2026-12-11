import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  applyTheme,
  resolveScheme,
  setScheme as persist,
  storedScheme,
  type ResolvedScheme,
  type ThemeScheme,
} from '@patricktabar/redrick-tokens/runtime';

/**
 * The React face of the theme runtime.
 *
 * It lives in `redrick-react` because that is where React is; the runtime itself lives in
 * `@patricktabar/redrick-tokens/runtime`, which this package already depends on — putting it in the generator
 * would have pulled `culori` and `zod` into every consumer of a button.
 *
 * Read through `useSyncExternalStore`: the stored choice and the OS preference are both external state, and
 * mirroring them into `useState` inside an effect is what causes the cascading render (and the hydration
 * mismatch) this hook exists to avoid. The only effect left applies the attribute — a side effect, not state.
 */
export interface UseThemeOptions {
  /** Required: a multi-tenant app namespaces it (`franco.theme.scheme`). */
  storageKey: string;
  /** The attribute `emitThemePair` wrote its dark block against. */
  attribute?: string;
}

export interface UseTheme {
  /** What is chosen: `light`, `dark`, or `system`. */
  choice: ThemeScheme;
  /** What that resolves to right now. */
  scheme: ResolvedScheme;
  /** Persist and apply. */
  setChoice: (choice: ThemeScheme) => void;
}

const DARK_QUERY = '(prefers-color-scheme: dark)';
const CHANGE = 'rdk-theme-change';

const subscribe = (onChange: () => void): (() => void) => {
  if (typeof window === 'undefined') return () => {};
  const media = window.matchMedia?.(DARK_QUERY);
  window.addEventListener(CHANGE, onChange);
  window.addEventListener('storage', onChange);
  media?.addEventListener?.('change', onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener('storage', onChange);
    media?.removeEventListener?.('change', onChange);
  };
};

export function useTheme({ storageKey, attribute }: UseThemeOptions): UseTheme {
  const choice = useSyncExternalStore(
    subscribe,
    () => storedScheme({ storageKey }),
    // The server has no storage and no OS: it renders the neutral answer, and the client resolves it.
    () => 'system' as ThemeScheme,
  );

  const scheme = useSyncExternalStore(
    subscribe,
    () => resolveScheme(choice, window.matchMedia?.(DARK_QUERY)?.matches ?? false),
    () => 'light' as ResolvedScheme,
  );

  useEffect(() => {
    const applied = applyTheme(choice, { storageKey, attribute });
    return applied.dispose;
  }, [choice, storageKey, attribute]);

  const setChoice = useCallback(
    (next: ThemeScheme) => {
      persist(next, { storageKey });
      window.dispatchEvent(new Event(CHANGE));
    },
    [storageKey],
  );

  return { choice, scheme, setChoice };
}

export { resolveScheme };
export type { ResolvedScheme, ThemeScheme };
