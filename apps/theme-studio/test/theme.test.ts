import { describe, expect, it } from 'vitest';
import {
  bindGroup,
  buildTheme,
  FONT_CHOICES,
  groupFamily,
  initialState,
  ownTint,
  PRESETS,
  ROLE_FACE_CHOICES,
  ROLE_GROUPS,
  TYPE_PAIRINGS,
  toFacets,
} from '../src/theme.ts';

describe('theme studio', () => {
  it('builds a theme from the initial state', () => {
    const theme = buildTheme(initialState);
    expect(theme.ok).toBe(true);
    expect(theme.css).toContain('[data-rdk-theme');
    expect(Object.keys(theme.tokens).length).toBeGreaterThan(50);
  });

  it('opens on the identity palette and its own cast, not on the raw multiplier', () => {
    // The packages ship 0.35 on the cast families; the studio previewed 1, so its theme was more charged
    // than the one `example` loads from the same presets.
    expect(initialState.neutralChroma).toBe(0.35);
    expect(toFacets(initialState).neutralChroma).toBe(0.35);
  });

  it('resets a tint to the cast of the palette, not to 1', () => {
    const graphite = PRESETS.find((preset) => preset.id === 'graphite');
    expect(graphite?.state.neutralChroma).toBe(0);
    expect(ownTint({ accent: graphite!.state.accent! })).toBe(0);
    expect(ownTint(initialState)).toBe(0.35);
    // a hand-picked accent has no family to read a cast from: the studio's own default is the answer
    expect(ownTint({ accent: '#123456' })).toBe(0.35);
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

  /* Every preset is offered in light and dark, so both schemes have to clear the same contrast gate. */
  it('keeps every preset legible in both schemes', () => {
    for (const preset of PRESETS) {
      for (const scheme of ['light', 'dark'] as const) {
        const theme = buildTheme({ ...initialState, ...preset.state, scheme });
        expect(
          theme.audit.ok,
          `${preset.id} · ${scheme}: ${theme.audit.failures.map((pair) => pair.label).join(', ')}`,
        ).toBe(true);
        expect(theme.ok).toBe(true);
      }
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

  /*
   * Every name in the Typefaces panel has to be the family the page paints. Two rules keep that honest:
   * a choice replaces the first family of the shipped stack (so the fallback tail survives), and the
   * generic families stay keywords — quoted, `"system-ui"` is a named family nobody registers and the
   * browser skips it for the next item in the stack.
   */
  it('binds every family the panel offers', () => {
    for (const role of ['sans', 'serif', 'mono'] as const) {
      for (const family of FONT_CHOICES[role]) {
        const theme = buildTheme({ ...initialState, [role]: family });
        const stack = toFacets({ ...initialState, [role]: family }).typography?.[role] ?? '';
        const generic = /^(system-ui|ui-monospace)$/.test(family);
        expect(stack.startsWith(generic ? family : `"${family}"`), `${family} is not the first family`).toBe(true);
        // the tail is the token's, not a shorter one retyped by the studio
        expect(stack.split(',').length).toBeGreaterThanOrEqual(4);
        expect(theme.preview).toContain(`--rdk-font-family-${role}: ${stack};`);
      }
    }
  });

  it('leaves the generic families unquoted', () => {
    expect(toFacets({ ...initialState, sans: 'system-ui' }).typography?.sans?.startsWith('system-ui,')).toBe(true);
    expect(toFacets({ ...initialState, mono: 'ui-monospace' }).typography?.mono?.startsWith('ui-monospace,')).toBe(
      true,
    );
    expect(
      toFacets({ ...initialState, sans: 'Instrument Sans' }).typography?.sans?.startsWith('"Instrument Sans",'),
    ).toBe(true);
  });

  /*
   * The per-role control: one decision per group, carried into the facets, and the emitted stylesheet really
   * binds two different families to two roles. This is the studio side of the generator test.
   */
  it('binds a group to a face and carries it into the facets', () => {
    const body = ROLE_GROUPS.find((group) => group.id === 'body')!;
    const serif = ROLE_FACE_CHOICES.body.find((face) => face.label === 'Newsreader')!;
    const roles = bindGroup(initialState.roles, body, serif.stack);

    expect(roles).toEqual({
      'body-lg': serif.stack,
      'body-md': serif.stack,
      'body-sm': serif.stack,
    });
    expect(groupFamily(roles, body)).toBe(serif.stack);
    expect(toFacets({ ...initialState, roles }).typography?.roles).toEqual(roles);

    // Clearing returns every role in the group to its slot, and the facets stop naming them.
    const cleared = bindGroup(roles, body, undefined);
    expect(cleared).toEqual({});
    expect(toFacets({ ...initialState, roles: cleared }).typography?.roles).toBeUndefined();

    // A theme that names no roles carries no `roles` key: the three slots are the default.
    expect(toFacets(initialState).typography?.roles).toBeUndefined();
  });

  it('sets two different families in one theme', () => {
    const display = bindGroup(
      initialState.roles,
      ROLE_GROUPS.find((group) => group.id === 'display')!,
      ROLE_FACE_CHOICES.display.find((face) => face.label === 'Newsreader')!.stack,
    );
    const roles = bindGroup(display, ROLE_GROUPS.find((group) => group.id === 'body')!, ROLE_FACE_CHOICES.body.find((face) => face.label === 'Literata')!.stack);
    const theme = buildTheme({ ...initialState, roles });

    expect(theme.preview).toContain('--rdk-font-family-display-lg: "Newsreader", Georgia');
    expect(theme.preview).toContain('--rdk-font-family-body-md: "Literata", Georgia');
    expect(theme.preview).toContain('--rdk-font-family-title-md: "Inter",');
  });

  it('offers the shipped faces per group, and keeps code on mono', () => {
    for (const group of ROLE_GROUPS) {
      const stacks = ROLE_FACE_CHOICES[group.id].map((face) => face.stack);
      expect(stacks.length).toBeGreaterThan(2);
      for (const stack of stacks) expect(stack.trim().length).toBeGreaterThan(3);
      expect(new Set(stacks).size).toBe(stacks.length);
    }
    // A display group can take a serif or a grotesque; a code role is identifiers, not prose.
    expect(ROLE_FACE_CHOICES.display.map((face) => face.label)).toEqual(
      expect.arrayContaining(['Source Serif 4', 'Inter', 'System UI', 'Helvetica']),
    );
    expect(ROLE_FACE_CHOICES.code.map((face) => face.label)).toEqual(['JetBrains Mono', 'Geist Mono', 'IBM Plex Mono']);
  });
});
