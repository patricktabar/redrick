import { emitThemePair, generateTheme, type ThemeFacetsInput } from '@patricktabar/redrick-themes';
import manifest from '@patricktabar/redrick-tokens/presets.json';
import tokenList from '@patricktabar/redrick-tokens/tokens.json' with { type: 'json' };

export interface StudioState {
  neutral: string;
  accent: string;
  danger: string;
  success: string;
  warning: string;
  info: string;
  scheme: 'light' | 'dark';
  scale: number;
  radiusScale: number;
  fontScale: number;
  /** Neutral-ramp chroma multiplier: 1 is the palette's own tint, 0 a true grey. */
  neutralChroma: number;
  /** The neutral step the accent aliases for a grayscale family; absent means a ramp of its own. */
  accentAlias?: number;
  /**
   * The label colour, when it was chosen instead of derived. Absent is the normal case: the family derives its second
   * voice from the accent's hue, and the studio shows that derivation before anyone overrides it.
   */
  support?: string;
  sans: string;
  serif: string;
  mono: string;
}

interface ManifestFamily {
  id: string;
  name: string;
  palette: { neutral: string; accent: string; info?: string; success?: string; warning?: string; danger?: string };
  neutralChroma?: number;
  accentAlias?: number;
}

const families = (manifest as { families: ManifestFamily[] }).families;

/**
 * A family is five seeds, not two: since the presets carry their own status colours, choosing a family in
 * the studio has to move the statuses with it — otherwise the tool would preview a palette the packages
 * do not ship.
 */
const paletteOf = (family: ManifestFamily): Partial<StudioState> => ({
  neutral: family.palette.neutral,
  accent: family.palette.accent,
  ...(family.palette.danger === undefined ? {} : { danger: family.palette.danger }),
  ...(family.palette.success === undefined ? {} : { success: family.palette.success }),
  ...(family.palette.warning === undefined ? {} : { warning: family.palette.warning }),
  ...(family.palette.info === undefined ? {} : { info: family.palette.info }),
  ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
  ...(family.accentAlias === undefined ? {} : { accentAlias: family.accentAlias }),
});

/** The studio opens on the identity family, not on a hand-written palette. */
const identity = families.find((family) => family.id === 'redrick') ?? families[0]!;

/**
 * The cast a palette gives its own ramp. A family preset carries it, so the studio has to open on it too:
 * opening on the raw multiplier (1) previewed a theme more charged than the one the packages ship, and the
 * `example` app — which loads the presets — looked like a different palette.
 */
const identityTint = identity.neutralChroma ?? 1;

export const initialState: StudioState = {
  neutral: identity.palette.neutral,
  accent: identity.palette.accent,
  danger: identity.palette.danger ?? '#b35026',
  success: identity.palette.success ?? '#548138',
  warning: identity.palette.warning ?? '#a45e1f',
  info: identity.palette.info ?? '#5a6eb0',
  scheme: 'light',
  scale: 1,
  radiusScale: 1,
  fontScale: 1,
  neutralChroma: identityTint,
  sans: 'Inter',
  serif: 'Source Serif 4',
  mono: 'JetBrains Mono',
};

/**
 * Presets come from the published manifest, so the studio cannot drift from what the packages ship.
 * The three shape/density presets are authoring shortcuts, not themes.
 */
export const PRESETS: { id: string; label: string; state: Partial<StudioState> }[] = [
  ...families.map((family) => ({
    id: family.id,
    label: family.name,
    state: paletteOf(family),
  })),
  { id: 'sharp', label: 'Sharp corners', state: { radiusScale: 0 } },
  { id: 'round', label: 'Round', state: { radiusScale: 2 } },
  { id: 'compact', label: 'Compact', state: { scale: 0.875, fontScale: 0.95 } },
];

/**
 * The tint a theme is *supposed* to have: the cast of the family its accent belongs to, or the studio's own
 * default when the accent was hand-picked. `Reset` restores this rather than the raw multiplier, because a
 * graphite theme reset to 1 would stop being grey.
 */
export function ownTint(state: Pick<StudioState, 'accent'>): number {
  const accent = state.accent.toLowerCase();
  const family = families.find((candidate) => candidate.palette.accent.toLowerCase() === accent);
  return family?.neutralChroma ?? identityTint;
}

type FamilyRole = 'sans' | 'serif' | 'mono';

/** The stacks the package ships, read from the tokens it publishes rather than retyped here. */
const BASE_STACK = Object.fromEntries(
  (['sans', 'serif', 'mono'] as const).map((role) => [
    role,
    String(
      (tokenList as { name: string; value: string | number }[]).find(
        (token) => token.name === `--rdk-font-family-${role}`,
      )?.value ?? '',
    ),
  ]),
) as Record<FamilyRole, string>;

/**
 * The generic families are keywords, not names. Quoted, `"system-ui"` is a *named* family that nobody
 * registers, so the browser skips it and paints the next item of the stack: the list offered `system-ui`
 * and the page showed `ui-sans-serif`.
 */
const CSS_GENERIC = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-serif',
  'ui-sans-serif',
  'ui-monospace',
  'ui-rounded',
  'math',
  'emoji',
  'fangsong',
]);

const cssFamily = (family: string): string => {
  const name = family.trim();
  return CSS_GENERIC.has(name.toLowerCase()) ? name.toLowerCase() : `"${name.replace(/["\\]/g, '\\$&')}"`;
};

/**
 * A choice is one family, not a new stack. Replacing the first family of the token's own stack keeps the
 * fallback tail the package promises (`"Helvetica Neue", Arial, "Noto Sans"`, `Consolas`, …); the
 * hand-written stacks this replaces dropped half of it, so picking a face also changed what it fell back to.
 */
const stackFor = (family: string, role: FamilyRole): string => {
  const base = BASE_STACK[role];
  const comma = base.indexOf(',');
  return comma === -1 ? cssFamily(family) : `${cssFamily(family)}${base.slice(comma)}`;
};

export const toFacets = (state: StudioState): ThemeFacetsInput => ({
  id: 'studio',
  name: 'Studio theme',
  scheme: state.scheme,
  palette: {
    neutral: state.neutral,
    accent: state.accent,
    danger: state.danger,
    success: state.success,
    warning: state.warning,
    info: state.info,
  },
  scale: state.scale,
  radiusScale: state.radiusScale,
  fontScale: state.fontScale,
  neutralChroma: state.neutralChroma,
  ...(state.accentAlias === undefined ? {} : { accentAlias: state.accentAlias }),
  ...(state.support === undefined ? {} : { support: state.support }),
  typography: {
    sans: stackFor(state.sans, 'sans'),
    serif: stackFor(state.serif, 'serif'),
    mono: stackFor(state.mono, 'mono'),
  },
});

/** Families the studio can switch between without downloading anything: shipped, then local stacks. */
export const FONT_CHOICES = {
  sans: ['Inter', 'Geist', 'Instrument Sans', 'Figtree', 'system-ui', 'Helvetica'],
  serif: ['Source Serif 4', 'Newsreader', 'Spectral', 'Literata', 'Crimson Pro', 'Georgia'],
  mono: ['JetBrains Mono', 'Geist Mono', 'IBM Plex Mono', 'ui-monospace', 'Menlo'],
} as const;

/**
 * Curated pairings, not a 6×6×5 matrix. A type system is a decision about a display face against a body face;
 * the combinations that were actually set and read are worth shipping as data, and free mixing stays
 * available underneath for the person who wants to explore.
 */
export const TYPE_PAIRINGS: {
  id: string;
  label: string;
  sans: string;
  serif: string;
  mono: string;
  note: string;
}[] = [
  {
    id: 'figtree-source-serif',
    label: 'Figtree · Source Serif 4',
    sans: 'Figtree',
    serif: 'Source Serif 4',
    mono: 'JetBrains Mono',
    note: 'the pair tested in production',
  },
  {
    id: 'instrument-newsreader',
    label: 'Instrument Sans · Newsreader',
    sans: 'Instrument Sans',
    serif: 'Newsreader',
    mono: 'JetBrains Mono',
    note: 'a warmer serif with a tighter sans',
  },
  {
    id: 'instrument-literata',
    label: 'Instrument Sans · Literata',
    sans: 'Instrument Sans',
    serif: 'Literata',
    mono: 'JetBrains Mono',
    note: 'the reading serif: longest lines, lowest fatigue',
  },
  {
    id: 'inter-source-serif',
    label: 'Inter · Source Serif 4',
    sans: 'Inter',
    serif: 'Source Serif 4',
    mono: 'JetBrains Mono',
    note: 'the neutral sans with the technical serif',
  },
];

/** Runs the generator and keeps the audit alongside the CSS, so the UI can refuse to export a bad theme. */
export function buildTheme(state: StudioState) {
  const theme = generateTheme(toFacets(state));
  /*
   * What a consumer pastes into its app is the pair, not the scheme being previewed: light on the theme
   * attribute, dark on the theme attribute plus the scheme, in one file. `preview` stays the single-scheme
   * block the stage renders.
   */
  const pair = emitThemePair({
    id: 'studio',
    name: 'Studio theme',
    light: { ...toFacets(state), scheme: 'light' },
    dark: { ...toFacets(state), scheme: 'dark' },
  });
  return {
    css: pair.css,
    preview: theme.css,
    audit: theme.audit,
    tokens: theme.tokens,
    ok: theme.audit.ok,
  };
}
