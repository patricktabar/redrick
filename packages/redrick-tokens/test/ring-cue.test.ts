import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dist = (file: string) => readFileSync(new URL(`../dist/${file}`, import.meta.url), 'utf8');

const css = dist('tokens.css');
const tokens = JSON.parse(dist('tokens.json')) as { path: string; name: string; value: string }[];
// The emitted JSON carries resolved values, so the *reference* between shadow and width can only be seen in the source.
const semantic = JSON.parse(
  readFileSync(new URL('../tokens/semantic.json', import.meta.url), 'utf8'),
) as { elevation: Record<string, { $value: string }> };

const find = (path: string) => tokens.find((token) => token.path === path);
const source = (name: string) => semantic.elevation[name];

/**
 * The cue ring is a shadow, and a shadow's spread is a number that can be written twice: once in the shadow and once in
 * the width a surface is told to clear. That is exactly how the ring got to `3px` in three families while the docs said a
 * 3px ring needs 2px of air. These assertions make the two numbers one: the shadow has to reference the width token, so
 * the only place a width can be written is the token itself.
 */
describe('the cue ring names its own width', () => {
  it('declares a width and a shadow that spends it', () => {
    const width = find('elevation.ring-cue-width');
    expect(width?.value, 'ring-cue-width exists').toBeTruthy();

    const cue = source('ring-cue');
    const soft = source('ring-cue-soft');
    expect(cue, 'ring-cue exists').toBeDefined();
    expect(soft, 'ring-cue-soft exists').toBeDefined();
    if (!cue || !soft) return;

    // A literal px in the shadow is the drift this test exists to prevent.
    for (const [name, shadow] of [
      ['ring-cue', cue],
      ['ring-cue-soft', soft],
    ] as const) {
      expect(shadow.$value, `${name} must reference the width token`).toContain('{elevation.ring-cue-width}');
      expect(shadow.$value, `${name} must not hardcode a spread`).not.toMatch(/0 0 0 \d+px/);
    }
  });

  it('emits the width as a variable the docs and consumers can read', () => {
    expect(css).toContain('--rdk-elevation-ring-cue-width:');
    expect(css).toContain('--rdk-elevation-ring-cue:');
    expect(css).toContain('--rdk-elevation-ring-cue-soft:');
  });

  it('keeps the soft cue half the strength of the cue', () => {
    expect(source('ring-cue')?.$value).toContain('14%');
    expect(source('ring-cue-soft')?.$value).toContain('7%');
  });
});
