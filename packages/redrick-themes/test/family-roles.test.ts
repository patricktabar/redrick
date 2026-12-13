import { describe, expect, it } from 'vitest';
import tokensJson from '@patricktabar/redrick-tokens/tokens.json' with { type: 'json' };
import { generateTheme } from '../src/emit.ts';

/**
 * A family choice has to reach the *roles*, not only the three base stacks. `--rdk-font-family-body-md`
 * resolves its `var(--rdk-font-family-sans)` on `:root`, so a theme scoped to a subtree that restated
 * only the base tokens would leave every paragraph in Inter while `--rdk-font-family-sans` read Figtree.
 */
const FAMILY_TOKENS = (tokensJson as { name: string }[])
  .map((token) => token.name)
  .filter((name) => name.startsWith('--rdk-font-family-'));

const theme = generateTheme({
  id: 'bind-test',
  name: 'Binding test',
  scheme: 'light',
  palette: { neutral: '#71717a', accent: '#4f46e5' },
  typography: {
    sans: '"Figtree", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    serif: '"Literata", Georgia, "Times New Roman", serif',
    mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
  },
});

const declared = (name: string): string | undefined => {
  const match = theme.css.match(new RegExp(`${name}:\\s*([^;]+);`));
  return match?.[1];
};

describe('family roles', () => {
  it('restates every family token, whatever its default stack looks like', () => {
    // The list comes from the shipped tokens, so a token added later is covered without editing this test.
    expect(FAMILY_TOKENS.length).toBeGreaterThanOrEqual(25);
    for (const name of FAMILY_TOKENS) expect(declared(name), `${name} is not declared in the theme block`).toBeTruthy();
  });

  it('gives each role the stack its name asks for', () => {
    const serif = /^--rdk-font-family-(display|headline|serif)(-|$)/;
    const mono = /^--rdk-font-family-(mono|code)(-|$)/;
    for (const name of FAMILY_TOKENS) {
      const expected = serif.test(name) ? '"Literata"' : mono.test(name) ? '"IBM Plex Mono"' : '"Figtree"';
      expect(declared(name)?.trim().startsWith(expected), `${name} does not start with ${expected}`).toBe(true);
    }
  });
});
