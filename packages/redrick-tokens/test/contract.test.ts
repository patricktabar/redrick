import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isSemantic } from '../src/index.ts';

const read = (name: string) =>
  JSON.parse(readFileSync(new URL(`../tokens/${name}.json`, import.meta.url), 'utf8')) as Record<string, any>;

const primitives = read('primitives');
const semantic = read('semantic');

function leaves(tree: Record<string, any>, prefix = ''): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && '$value' in value) out.push([path, String(value.$value)]);
    else if (value && typeof value === 'object') out.push(...leaves(value, path));
  }
  return out;
}

const primitivePaths = new Set(leaves(primitives).map(([p]) => p));
const semanticPaths = new Set(leaves(semantic).map(([p]) => p));
/** References may point at a primitive or at another semantic token (the alias layer). */
const knownPaths = new Set([...primitivePaths, ...semanticPaths]);
const REF = /^\{([^}]+)\}$/;

describe('semantic contract', () => {
  it('references only existing tokens', () => {
    const missing = leaves(semantic)
      .map(([path, value]) => [path, REF.exec(value)?.[1]] as const)
      .filter(([, ref]) => ref && !knownPaths.has(ref))
      .map(([path, ref]) => `${path} -> ${ref}`);
    expect(missing).toEqual([]);
  });

  it('covers five tones with seven roles each', () => {
    const tones = ['neutral', 'accent', 'danger', 'success', 'warning'];
    const roles = ['subtle', 'subtle-hover', 'border', 'solid', 'solid-hover', 'text', 'on-solid'];
    for (const tone of tones) {
      for (const role of roles) expect(semantic.tone[tone][role].$value).toMatch(REF);
    }
  });

  it('classifies semantic paths and ramp steps', () => {
    expect(isSemantic('color.bg.canvas')).toBe(true);
    expect(isSemantic('tone.accent.solid')).toBe(true);
    expect(isSemantic('color.neutral.1')).toBe(false);
    expect(isSemantic('space.300')).toBe(false);
  });

  it('records the oklch intent of every primitive colour', () => {
    const colours = leaves(primitives).filter(([path]) => path.startsWith('color.'));
    expect(colours.length).toBeGreaterThan(0);
    const missing: string[] = [];
    for (const [path] of colours) {
      const [hue, step] = path.split('.').slice(1) as [string, string];
      const token = (primitives.color as Record<string, Record<string, { $description?: string }>>)[hue]?.[step];
      if (!token?.$description?.startsWith('oklch(')) missing.push(path);
    }
    expect(missing).toEqual([]);
  });

  it('has no self-referencing tokens', () => {
    const selfRefs = leaves(semantic).filter(([path, value]) => value === `{${path}}`);
    expect(selfRefs).toEqual([]);
  });

  it('maps every legacy alias onto an M3 role', () => {
    const aliases = ['control', 'label', 'body', 'body-sm', 'title', 'title-lg', 'display', 'metric'];
    const roles = new Set([
      'display-lg',
      'display-md',
      'display-sm',
      'headline-lg',
      'headline-md',
      'headline-sm',
      'title-lg',
      'title-md',
      'title-sm',
      'body-lg',
      'body-md',
      'body-sm',
      'label-lg',
      'label-md',
      'label-sm',
      'code',
    ]);
    for (const alias of aliases) {
      const ref = REF.exec(semantic.fontSize[alias].$value)?.[1] ?? '';
      expect(roles.has(ref.replace('fontSize.', ''))).toBe(true);
    }
  });

  it('has no duplicate leaves', () => {
    const paths = leaves(semantic).map(([p]) => p);
    expect(new Set(paths).size).toBe(paths.length);
  });
});
