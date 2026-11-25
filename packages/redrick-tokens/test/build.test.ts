import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const packageRoot = new URL('..', import.meta.url).pathname;
execFileSync('node', ['build.mjs'], { cwd: packageRoot, stdio: 'pipe' });

const css = readFileSync(new URL('../dist/tokens.css', import.meta.url), 'utf8');
const tokens = JSON.parse(readFileSync(new URL('../dist/tokens.json', import.meta.url), 'utf8')) as Array<{
  path: string;
  name: string;
  value: string;
}>;

describe('token build', () => {
  it('emits primitives with the rdk prefix', () => {
    expect(css).toContain('--rdk-color-neutral-1:');
    expect(css).toContain('--rdk-color-accent-9:');
  });

  it('wraps sized tokens in the scale calc', () => {
    expect(css).toMatch(/--rdk-space-300: calc\(12px \* var\(--rdk-scale-space\)\)/);
    expect(css).toMatch(/--rdk-radius-md: calc\(8px \* var\(--rdk-scale-radius\)\)/);
  });

  it('keeps semantic aliases as var references', () => {
    expect(css).toMatch(/--rdk-color-bg-canvas: var\(--rdk-color-neutral-1\)/);
    expect(css).toMatch(/--rdk-tone-accent-solid: var\(--rdk-color-accent-9\)/);
  });

  it('emits the tone tier for all five tones', () => {
    for (const tone of ['neutral', 'accent', 'danger', 'success', 'warning']) {
      expect(css).toContain(`--rdk-tone-${tone}-subtle:`);
      expect(css).toContain(`--rdk-tone-${tone}-on-solid:`);
    }
  });

  it('emits the dark theme with both selectors', () => {
    const dark = readFileSync(new URL('../dist/themes/redrick-dark.css', import.meta.url), 'utf8');
    expect(dark).toContain('[data-rdk-theme="redrick-dark"]');
    expect(dark).toContain('[data-rdk-palette="redrick"][data-rdk-scheme="dark"]');
    expect(dark).toContain('@layer rdk.theme.variant');
  });

  it('writes the machine-readable artifact', () => {
    const paths = tokens.map((t) => t.path);
    expect(paths).toContain('color.bg.canvas');
    expect(paths).toContain('tone.accent.solid');
    for (let step = 1; step <= 12; step++) expect(paths).toContain(`color.neutral.${step}`);
  });
});
