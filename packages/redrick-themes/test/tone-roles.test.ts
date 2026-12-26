import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { generateTheme, TONES } from '../src/index.ts';

/**
 * Every tone role the token build ships has to be emitted by the generator too.
 *
 * This is the check that was missing: the Studio's live theme is generated, the shipped presets are not,
 * and the two drifted — `tone.*.border-quiet` and `tone.*.on-subtle` were in the presets and in the token
 * build but not in `ROLE_STEP`. A generated theme left those two declarations out, so a chip inside it took
 * the fill from its own theme and its border and ink from `:root` — a green tag with a red outline.
 */
const tokensCss = readFileSync(
  join(process.cwd(), '..', 'redrick-tokens', 'dist', 'tokens.css'),
  'utf8',
);
const shipped = [
  ...new Set(
    [...tokensCss.matchAll(/--rdk-tone-([a-z]+)-([a-z-]+):/g)].map((m) => `${m[1]}.${m[2]}`),
  ),
].filter((entry) => (TONES as readonly string[]).includes(entry.split('.')[0]!));

describe('the generator emits every tone role the token build ships', () => {
  const theme = generateTheme({
    id: 'probe',
    name: 'Probe',
    scheme: 'light',
    palette: { neutral: '#6f6764', accent: '#ba4546' } as never,
  });

  it('has a rule for every role of every tone', () => {
    expect(shipped.length).toBeGreaterThan(0);
    const missing = shipped.filter((entry) => {
      const [tone, role] = entry.split('.');
      return !theme.css.includes(`--rdk-tone-${tone}-${role}:`);
    });
    expect(missing).toEqual([]);
  });

  it('keeps the quiet border and the subtle ink on the ramp steps the tokens use', () => {
    // The token build reads these from `color.<tone>.7` and `color.<tone>.10`; the generator has to agree.
    expect(theme.tokens['tone.accent.border-quiet']).toBe(theme.tokens['color.accent.7']);
    expect(theme.tokens['tone.accent.on-subtle']).toBe(theme.tokens['color.accent.10']);
  });
});
