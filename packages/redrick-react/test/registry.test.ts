import { readdirSync } from 'node:fs';
import { join } from 'node:path';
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

  it('describes what a family is, never whether its CSS variables are documented', () => {
    // The two vocabularies are gone: every family is built (exports parts) or tested (has a test file).
    expect(new Set(registry.map((family) => family.status))).toEqual(new Set(['built', 'tested']));
    for (const family of registry) {
      expect(family.parts.length, `${family.id} exports parts`).toBeGreaterThan(0);
    }

    // `page` is the regression: it exports parts, has tests under another name, and documents no vars.
    const page = registry.find((family) => family.id === 'page');
    expect(page?.status).toBe('built');
    expect(page?.vars).toEqual([]);
  });

  it('derives tested from the family test files on disk', () => {
    const testDir = join(process.cwd(), 'test');
    const testFiles = new Set(
      readdirSync(testDir)
        .filter((file) => file.endsWith('.test.tsx'))
        .map((file) => file.replace(/\.test\.tsx$/, '')),
    );
    const mismatched = registry
      .filter((family) => (family.status === 'tested') !== testFiles.has(family.id))
      .map((family) => `${family.id}:${family.status}`);
    expect(mismatched, 'update the testedFamilies set in src/registry.ts to match test/*.test.tsx').toEqual([]);
  });

  it('gives every family 2–5 aliases and a when-to-use line', () => {
    for (const family of registry) {
      expect(family.aliases.length, `${family.id} aliases`).toBeGreaterThanOrEqual(2);
      expect(family.aliases.length, `${family.id} aliases`).toBeLessThanOrEqual(5);
      expect(family.whenToUse.trim(), `${family.id} whenToUse`).not.toBe('');
    }
    const tabsNav = registry.find((family) => family.id === 'tabs-nav');
    expect(tabsNav?.aliases).toContain('tabs navigation links');
    expect(tabsNav?.whenToUse).toContain('NavTabs');
  });

  it('only declares exports that react-aria-components actually has', () => {
    const real = new Set(Object.keys(RAC));
    const bogus = registry.flatMap((family) =>
      family.rac.filter((name) => !real.has(name)).map((name) => `${family.id}:${name}`),
    );
    expect(bogus).toEqual([]);
  });
});
