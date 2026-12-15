export const SCHEME_PREFERENCE_KEY = 'rdk-scheme';

export type ColorSchemePreference = 'light' | 'dark' | 'system';
export type ResolvedScheme = 'light' | 'dark';

export interface SchemeScriptOptions {
  /** The attribute the theme reads. `data-rdk-scheme` by default. */
  attribute?: string;
  /** Where the preference is stored. `rdk-scheme` by default. */
  storageKey?: string;
  /** What to do when the visitor has never chosen: `system` follows the machine, `light` ignores it. */
  fallback?: ColorSchemePreference;
  /** Also set `data-rdk-theme` from storage, so a themed app paints in its theme before hydration. */
  themeAttribute?: string;
  themeStorageKey?: string;
}

export function readSchemePreference(
  storageKey = SCHEME_PREFERENCE_KEY,
  storage: Storage | undefined = typeof window === 'undefined' ? undefined : window.localStorage,
): ColorSchemePreference {
  try {
    const stored = storage?.getItem(storageKey);
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  } catch {
    // A blocked storage is not a reason to fail to paint.
  }
  return 'system';
}

export function resolveScheme(
  preference: ColorSchemePreference,
  matchesDark: boolean = typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches,
): ResolvedScheme {
  if (preference === 'system') return matchesDark ? 'dark' : 'light';
  return preference;
}

/**
 * Sets the two attributes the theme reads. Called before paint by `ColorSchemeScript`, and again on every change
 * — the component never owns the preference, it only applies it.
 */
export function applyScheme(
  preference: ColorSchemePreference,
  options: Pick<SchemeScriptOptions, 'attribute' | 'storageKey' | 'themeAttribute' | 'themeStorageKey'> = {},
): ResolvedScheme {
  const {
    attribute = 'data-rdk-scheme',
    storageKey = SCHEME_PREFERENCE_KEY,
    themeAttribute,
    themeStorageKey,
  } = options;

  const resolved = resolveScheme(preference);
  const root = document.documentElement;
  root.setAttribute(attribute, resolved);
  root.style.colorScheme = resolved;

  try {
    window.localStorage.setItem(storageKey, preference);
  } catch {
    // Ignore: a preference that cannot be stored is still applied for this page.
  }

  if (themeAttribute && themeStorageKey) {
    try {
      const theme = window.localStorage.getItem(themeStorageKey);
      if (theme) root.setAttribute(themeAttribute, theme);
    } catch {
      // Ignore, as above.
    }
  }

  return resolved;
}

/**
 * The source of the blocking `<script>` that goes in `<head>`, ahead of any stylesheet.
 *
 * It exists because `data-rdk-scheme` is set by JavaScript, and JavaScript runs after the first paint: without
 * this, a dark app flashes white for one frame on every cold load — the exact defect the attribute was meant to
 * prevent. Four statements, no dependency, no network.
 */
export function colorSchemeScriptSource(options: SchemeScriptOptions = {}): string {
  const {
    attribute = 'data-rdk-scheme',
    storageKey = SCHEME_PREFERENCE_KEY,
    fallback = 'system',
    themeAttribute,
    themeStorageKey,
  } = options;

  return `(function(){try{var s=localStorage.getItem(${JSON.stringify(storageKey)})||${JSON.stringify(fallback)};var d=s==='dark'||(s==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.setAttribute(${JSON.stringify(attribute)},d?'dark':'light');document.documentElement.style.colorScheme=d?'dark':'light';${
    themeAttribute && themeStorageKey
      ? `var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(t)document.documentElement.setAttribute(${JSON.stringify(themeAttribute)},t);`
      : ''
  }}catch(e){}})();`;
}

export interface ColorSchemeScriptProps extends SchemeScriptOptions {
  /** React's `nonce` for a CSP that forbids inline scripts without one. */
  nonce?: string;
}

/**
 * Renders the blocking initialization. Put it as the first child of `<head>`, above the stylesheet links.
 */
export function ColorSchemeScript({ nonce, ...options }: ColorSchemeScriptProps) {
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      // The content is a constant built from strings, never from user input.
      dangerouslySetInnerHTML={{ __html: colorSchemeScriptSource(options) }}
    />
  );
}
