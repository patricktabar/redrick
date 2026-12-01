import * as RAC from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { registry } from '../src/registry.ts';

describe('registry', () => {
  it('has unique ids', () => {
    const ids = registry.map((family) => family.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('covers every tier', () => {
    // Counts drift with every family that ships; what must hold is that each tier has one.
    for (const tier of ['A', 'B', 'C', 'D'] as const) {
      expect(registry.filter((f) => f.tier === tier).length).toBeGreaterThan(0);
    }
    expect(registry.length).toBeGreaterThanOrEqual(49);
  });

  it('marks shipped families as tested with documented vars', () => {
    const button = registry.find((family) => family.id === 'button');
    expect(button?.status).toBe('tested');
    expect(button?.vars).toContain('--rdk-button-bg');
  });

  it('only declares exports that react-aria-components actually has', () => {
    const real = new Set(Object.keys(RAC));
    const bogus = registry.flatMap((family) =>
      family.rac.filter((name) => !real.has(name)).map((name) => `${family.id}:${name}`),
    );
    expect(bogus).toEqual([]);
  });
});
