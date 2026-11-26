import { generateTheme, type ThemeFacetsInput } from '@patricktabar/redrick-themes';

export interface StudioState {
  neutral: string;
  accent: string;
  danger: string;
  success: string;
  warning: string;
  scheme: 'light' | 'dark';
  scale: number;
  radiusScale: number;
  fontScale: number;
}

export const initialState: StudioState = {
  neutral: '#71717a',
  accent: '#4f46e5',
  danger: '#e03131',
  success: '#2f9e44',
  warning: '#f08c00',
  scheme: 'light',
  scale: 1,
  radiusScale: 1,
  fontScale: 1,
};

export const PRESETS: { id: string; label: string; state: Partial<StudioState> }[] = [
  { id: 'default', label: 'Default', state: { neutral: '#71717a', accent: '#4f46e5', radiusScale: 1 } },
  { id: 'slate-cyan', label: 'Slate + Cyan', state: { neutral: '#64748b', accent: '#0891b2' } },
  { id: 'zinc-emerald', label: 'Zinc + Emerald', state: { neutral: '#71717a', accent: '#059669' } },
  { id: 'stone-amber', label: 'Stone + Amber', state: { neutral: '#78716c', accent: '#d97706' } },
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
  },
  scale: state.scale,
  radiusScale: state.radiusScale,
  fontScale: state.fontScale,
});

/** Runs the generator and keeps the audit alongside the CSS, so the UI can refuse to export a bad theme. */
export function buildTheme(state: StudioState) {
  const theme = generateTheme(toFacets(state));
  return {
    css: theme.css,
    audit: theme.audit,
    tokens: theme.tokens,
    ok: theme.audit.ok,
  };
}
