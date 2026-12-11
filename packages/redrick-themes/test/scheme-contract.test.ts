import { describe, expect, it } from 'vitest';
import { emitThemePair, generateTheme } from '../src/index.ts';

/**
 * The scheme contract, as CSS. A consumer that switches at runtime wants one file and one attribute; two
 * files with the same selector cannot be distinguished, which is the bug this contract exists to remove.
 */
const EMBER = { neutral: '#6b625c', accent: '#e8590c' };

describe('emitThemePair', () => {
  const { css } = emitThemePair({
    id: 'ember',
    name: 'Ember',
    light: { id: 'ember', name: 'Ember', scheme: 'light', palette: EMBER },
    dark: { id: 'ember', name: 'Ember', scheme: 'dark', palette: EMBER },
  });

  it('writes one stylesheet with both schemes and distinct selectors', () => {
    expect(css).toContain('[data-rdk-theme="ember"] {');
    expect(css).toContain('[data-rdk-theme="ember"][data-rdk-scheme="dark"] {');
    // One block each: the light selector must not appear again with the scheme attribute.
    expect(css.match(/\[data-rdk-theme="ember"\] \{/g)).toHaveLength(1);
    expect(css.match(/data-rdk-scheme="dark"/g)).toHaveLength(1);
  });

  it('declares color-scheme in each block', () => {
    expect(css).toContain('color-scheme: light;');
    expect(css).toContain('color-scheme: dark;');
  });

  it('keeps the light block identical to the single-scheme emitter', () => {
    const single = generateTheme({ id: 'ember', name: 'Ember', scheme: 'light', palette: EMBER });
    // Same declarations, same values — the pair only changes the selector, never the theme.
    const declarations = single.css.split('\n').filter((line) => line.trim().startsWith('--rdk-'));
    for (const declaration of declarations) expect(css).toContain(declaration.trim());
  });
});
