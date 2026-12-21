import { describe, expect, it } from 'vitest';
import tokensJson from '@patricktabar/redrick-tokens/tokens.json' with { type: 'json' };
import { generateTheme } from '../src/emit.ts';
import { facetsSchema, TYPE_ROLE_IDS } from '../src/schema.ts';

/**
 * The type system used to be closed: every role token was wired to one of three slots, so a theme could
 * have one serif and one sans and nothing else. A display face wants a different serif from body copy —
 * different reading tasks, different optical sizes — so a role may now carry its own stack.
 */
const theme = generateTheme({
  id: 'two-serifs',
  name: 'Two serifs',
  scheme: 'light',
  palette: { neutral: '#71717a', accent: '#4f46e5' },
  typography: {
    sans: '"Inter", ui-sans-serif, system-ui, sans-serif',
    serif: '"Source Serif 4", Georgia, serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
    roles: {
      'display-lg': '"Source Serif 4", serif',
      'body-md': '"Newsreader", serif',
    },
  },
});

const declared = (name: string): string | undefined =>
  theme.css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]?.trim();

const tokenValue = (name: string): string | undefined =>
  (tokensJson as { name: string; value: string | number }[]).find((token) => token.name === name)?.value as
    | string
    | undefined;

describe('per-role family override', () => {
  it('emits two different families for two different roles', () => {
    const display = declared('--rdk-font-family-display-lg');
    const body = declared('--rdk-font-family-body-md');

    expect(display).toBe('"Source Serif 4", serif');
    expect(body).toBe('"Newsreader", serif');
    // The point of the feature: one theme, two serifs, and they are not the same declaration.
    expect(display).not.toBe(body);
    expect(theme.css.match(/--rdk-font-family-display-lg:[^;]+;/g)).toHaveLength(1);
  });

  it('leaves a role with no stack on the slot it always had', () => {
    // `title-md` names nothing, so it follows the theme's sans slot — and the token itself still
    // remaps to that slot on :root. Neither side of the chain was touched.
    expect(declared('--rdk-font-family-title-md')).toBe('"Inter", ui-sans-serif, system-ui, sans-serif');
    expect(tokenValue('--rdk-font-family-title-md')).toContain('Inter');
    expect(declared('--rdk-font-family-headline-md')).toBe('"Source Serif 4", Georgia, serif');
  });

  it('carries an alias when the role it names is overridden', () => {
    // `body-sm` and `body` are aliases of `body-md`/`body-lg` in the token build: an override that left
    // them on the slot would put half the paragraphs in a different face.
    expect(declared('--rdk-font-family-body-sm')).toBe('"Newsreader", serif');
    expect(declared('--rdk-font-family-body')).toBe('"Inter", ui-sans-serif, system-ui, sans-serif');
  });

  it('changes nothing for a theme that names no roles', () => {
    const plain = generateTheme({
      id: 'closed',
      name: 'Closed',
      scheme: 'light',
      palette: { neutral: '#71717a', accent: '#4f46e5' },
    });
    expect(plain.facets.typography.roles).toEqual({});
    expect(plain.css).not.toContain('"Newsreader"');
    // every role still restated, exactly as before the field existed
    for (const id of TYPE_ROLE_IDS) {
      if (id === 'overline') continue;
      expect(plain.css, `${id} is not declared`).toContain(`--rdk-font-family-${id}:`);
    }
  });
});

describe('roles in the schema', () => {
  const facets = (roles: Record<string, string>) => ({
    id: 'typo',
    name: 'Typo',
    scheme: 'light' as const,
    palette: { neutral: '#71717a', accent: '#4f46e5' },
    typography: { sans: 'sans-serif', serif: 'serif', mono: 'monospace', roles },
  });

  it('rejects a role id that does not exist, instead of dropping the entry', () => {
    expect(() => facetsSchema.parse(facets({ 'display-lgg': 'serif' }))).toThrow(/display-lgg/);
    expect(() => facetsSchema.parse(facets({ Display: 'serif' }))).toThrow();
  });

  it('rejects an empty stack', () => {
    expect(() => facetsSchema.parse(facets({ 'body-md': '   ' }))).toThrow();
  });

  it('accepts every real role id, and defaults to no overrides', () => {
    expect(TYPE_ROLE_IDS).toHaveLength(17);
    for (const id of TYPE_ROLE_IDS) {
      expect(facetsSchema.parse(facets({ [id]: 'serif' })).typography.roles).toEqual({ [id]: 'serif' });
    }
    expect(facetsSchema.parse(facets({})).typography.roles).toEqual({});
  });

  /*
   * `overline` is a role with no family token: `typography.css` binds it to `--rdk-font-family-label-sm`.
   * It is accepted by the schema (it is a real id, not a typo) and deliberately not emitted, so the
   * expectation is written down rather than left to look like a bug.
   */
  it('accepts an overline override and does not emit a token for it', () => {
    const withOverline = generateTheme({
      id: 'overline',
      name: 'Overline',
      scheme: 'light',
      palette: { neutral: '#71717a', accent: '#4f46e5' },
      typography: {
        sans: 'sans-serif',
        serif: 'serif',
        mono: 'monospace',
        roles: { overline: '"Spectral", serif' },
      },
    });
    expect(withOverline.css).not.toContain('--rdk-font-family-overline');
    // it inherits the label family instead
    expect(withOverline.css).toContain('--rdk-font-family-label-sm: sans-serif;');
  });
});
