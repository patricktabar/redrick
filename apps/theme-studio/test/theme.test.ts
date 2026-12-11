import { describe, expect, it } from 'vitest';
import { buildTheme, FONT_CHOICES, initialState, PRESETS, TYPE_PAIRINGS, toFacets } from '../src/theme.ts';

describe('theme studio', () => {
  it('builds a theme from the initial state', () => {
    const theme = buildTheme(initialState);
    expect(theme.ok).toBe(true);
    expect(theme.css).toContain('[data-rdk-theme');
    expect(Object.keys(theme.tokens).length).toBeGreaterThan(50);
  });

  it('maps state to facets the generator accepts', () => {
    const facets = toFacets({ ...initialState, accent: '#0891b2' });
    expect(facets.palette.accent).toBe('#0891b2');
    expect(facets.id).toBe('studio');
  });

  it('produces different ramps for different accents', () => {
    const indigo = buildTheme({ ...initialState, accent: '#4f46e5' });
    const cyan = buildTheme({ ...initialState, accent: '#0891b2' });
    expect(indigo.tokens['color.accent.9']).not.toBe(cyan.tokens['color.accent.9']);
  });

  it('keeps every preset within the facet ranges', () => {
    for (const preset of PRESETS) {
      const theme = buildTheme({ ...initialState, ...preset.state });
      expect(theme.css.length).toBeGreaterThan(1000);
      expect(theme.audit.pairs.length).toBeGreaterThan(3);
    }
  });

  /* A curated pairing is only a promise if every family in it is one the package ships. */
  it('names only shipped families in the curated pairings', () => {
    for (const pairing of TYPE_PAIRINGS) {
      expect(FONT_CHOICES.sans).toContain(pairing.sans);
      expect(FONT_CHOICES.serif).toContain(pairing.serif);
      expect(FONT_CHOICES.mono).toContain(pairing.mono);
      expect(pairing.note.length).toBeGreaterThan(10);
    }
    expect(new Set(TYPE_PAIRINGS.map((pairing) => pairing.id)).size).toBe(TYPE_PAIRINGS.length);
  });

  /* The export is the pair; the stage is one scheme. */
  it('exports both schemes in one stylesheet and previews one', () => {
    const theme = buildTheme(initialState);
    expect(theme.css).toContain('[data-rdk-theme="studio"] {');
    expect(theme.css).toContain('[data-rdk-theme="studio"][data-rdk-scheme="dark"] {');
    expect(theme.css).toContain('color-scheme: light;');
    expect(theme.css).toContain('color-scheme: dark;');
    // the preview block must not carry the dark selector, or the stage would flip itself
    expect(theme.preview).not.toContain('data-rdk-scheme');
  });
});
