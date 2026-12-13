import { emitThemePair, generateTheme, type ThemeFacetsInput } from '@patricktabar/redrick-themes';
import manifest from '@patricktabar/redrick-tokens/presets.json';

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
  sans: string;
  serif: string;
  mono: string;
}

interface ManifestFamily {
  id: string;
  name: string;
  palette: { neutral: string; accent: string; info?: string; success?: string; warning?: string; danger?: string };
  neutralChroma?: number;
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
});

/** The studio opens on the identity family, not on a hand-written palette. */
const identity = families.find((family) => family.id === 'redrick') ?? families[0]!;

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
  neutralChroma: 1,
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
  typography: {
    sans: `"${state.sans}", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`,
    serif: `"${state.serif}", Georgia, "Times New Roman", serif`,
    mono: `"${state.mono}", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`,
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
