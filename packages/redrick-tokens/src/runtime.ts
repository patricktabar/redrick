/**
 * The theme runtime: the half a generator cannot own.
 *
 * `emitThemePair` writes the CSS; this decides which scheme is on, before the first paint, and keeps it
 * right while the user is on `system`. Every consumer otherwise re-implements this — and the pre-paint part
 * is the one that is easy to get wrong, because a scheme applied after paint is a flash.
 *
 * No DOM at import time and no React: this module runs in a browser, in a worker-less script tag, and in a
 * test with jsdom.
 */

export type ThemeScheme = 'light' | 'dark' | 'system';
export type ResolvedScheme = 'light' | 'dark';

export interface ThemeRuntimeOptions {
  /**
   * Where the choice is stored. Required, never defaulted: a multi-tenant app namespaces it
   * (`franco.theme.scheme`), and a library that picks a global key collides with the next library that does.
   */
  storageKey: string;
  /** The attribute `emitThemePair` wrote its dark block against. */
  attribute?: string;
  /** Injected for tests; defaults to `window.matchMedia('(prefers-color-scheme: dark)')`. */
  matchMedia?: (query: string) => MediaQueryList;
  /** Injected for tests; defaults to `document.documentElement`. */
  root?: HTMLElement;
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

const read = (key: string): ThemeScheme | null => {
  try {
    const value = globalThis.localStorage?.getItem(key);
    return value === 'light' || value === 'dark' || value === 'system' ? value : null;
  } catch {
    return null;
  }
};

const write = (key: string, value: ThemeScheme): void => {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    /* private mode, quota, a disabled store: the theme still applies for this session */
  }
};

/** The scheme a choice resolves to. `system` asks the OS; a stored value always wins over the OS. */
export function resolveScheme(
  choice: ThemeScheme,
  prefersDark: boolean,
): ResolvedScheme {
  if (choice === 'system') return prefersDark ? 'dark' : 'light';
  return choice;
}

/** What is currently chosen: the stored value, or `system` when nothing is stored. */
export function storedScheme(options: Pick<ThemeRuntimeOptions, 'storageKey'>): ThemeScheme {
  return read(options.storageKey) ?? 'system';
}

/**
 * Applies a scheme to the document: the attribute `emitThemePair` keys on, plus `color-scheme` so form
 * controls and scrollbars follow. Returns the resolved scheme and a teardown for the media listener.
 */
export function applyTheme(
  choice: ThemeScheme,
  options: ThemeRuntimeOptions,
): { scheme: ResolvedScheme; dispose: () => void } {
  const root = options.root ?? globalThis.document?.documentElement;
  const attribute = options.attribute ?? 'data-rdk-scheme';
  const matchMedia = options.matchMedia ?? ((query: string) => globalThis.matchMedia(query));

  const paint = (): ResolvedScheme => {
    const resolved = resolveScheme(choice, matchMedia(DARK_QUERY).matches);
    if (root) {
      root.setAttribute(attribute, resolved);
      root.style.colorScheme = resolved;
    }
    return resolved;
  };

  const scheme = paint();

  // Only `system` needs to keep listening: a fixed choice is the user overriding the OS.
  if (choice !== 'system' || !root) return { scheme, dispose: () => {} };

  const media = matchMedia(DARK_QUERY);
  const onChange = () => paint();
  media.addEventListener?.('change', onChange);
  return {
    scheme,
    dispose: () => media.removeEventListener?.('change', onChange),
  };
}

/** The choice the runtime should start from: stored value, else `system`. */
export function initialScheme(options: Pick<ThemeRuntimeOptions, 'storageKey'>): ThemeScheme {
  return storedScheme(options);
}

/** Persists a choice. `system` is stored too, so "follow the OS" survives a reload. */
export function setScheme(choice: ThemeScheme, options: Pick<ThemeRuntimeOptions, 'storageKey'>): void {
  write(options.storageKey, choice);
}

/**
 * The pre-paint script, as a string, for a server-rendered inline `<script>`.
 *
 * It runs before the first paint — that is the whole point — so it cannot import anything: it carries its
 * own copy of the resolution rule. Keep it in step with `resolveScheme`; the test asserts the two agree.
 */
export function applyThemeScript(options: Pick<ThemeRuntimeOptions, 'storageKey' | 'attribute'>): string {
  const key = JSON.stringify(options.storageKey);
  const attribute = JSON.stringify(options.attribute ?? 'data-rdk-scheme');
  return `(function(){try{var k=${key},a=${attribute},s=localStorage.getItem(k);if(s!=='light'&&s!=='dark'){s='system'}var d=window.matchMedia('(prefers-color-scheme: dark)').matches,r=s==='system'?(d?'dark':'light'):s;document.documentElement.setAttribute(a,r);document.documentElement.style.colorScheme=r}catch(e){}})()`;
}
