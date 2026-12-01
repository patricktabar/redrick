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

/**
 * Series colours are non-text graphics: WCAG 1.4.11 asks for 3:1 against the surface they sit on.
 * The palette is shared by both schemes, so each colour must clear the requirement on the light
 * canvas and on the dark one — #0ea5e9 did not (2.77:1 on white) and shipped anyway.
 */
describe('chart palette', () => {
  const hex = (value: string) => {
    const clean = value.replace('#', '');
    const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean;
    return [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
  };
  const luminance = (rgb: [number, number, number]) => {
    const channel = (c: number) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
  };
  const contrast = (a: [number, number, number], b: [number, number, number]) => {
    const [x, y] = [luminance(a), luminance(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };

  it('keeps every series colour above 3:1 in both schemes', () => {
    const categorical = primitives.chart.categorical as Record<string, { $value: string }>;
    const canvas = { light: [255, 255, 255] as [number, number, number], dark: [15, 15, 16] as [number, number, number] };
    const failures = Object.entries(categorical)
      .map(([index, token]) => [index, token.$value] as const)
      .flatMap(([index, value]) =>
        (['light', 'dark'] as const)
          .map((scheme) => [index, value, scheme, contrast(hex(value), canvas[scheme])] as const)
          .filter(([, , , ratio]) => ratio < 3)
          .map(([i, v, s, ratio]) => `chart.categorical.${i} ${v} on ${s} canvas: ${ratio.toFixed(2)}:1`),
      );
    expect(failures).toEqual([]);
  });
});

/**
 * A gradient button has one ink and two stops. The ink has to clear 4.5:1 on both, in both schemes —
 * the first version started at step 9 and measured 4.43:1 on success, which is why it starts at 10.
 */
describe('gradient contract', () => {
  const toRgb = (value: string) => {
    const clean = value.replace('#', '');
    const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean;
    return [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
  };
  const luminance = ([r, g, b]: [number, number, number]) => {
    const channel = (c: number) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  };
  const contrast = (a: [number, number, number], b: [number, number, number]) => {
    const [x, y] = [luminance(a), luminance(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const resolve = (ref: string): string => {
    const path = REF.exec(ref)?.[1];
    if (!path) return ref;
    const [group, key] = path.split('.');
    const tree = (primitives as Record<string, any>)[group!];
    const node = tree?.[key!];
    return typeof node?.$value === 'string' ? resolve(node.$value) : ref;
  };

  it('clears 4.5:1 on both stops of every tone', () => {
    const ink = resolve(semantic.gradient.on.$value);
    const failures = ['accent', 'danger', 'success', 'warning'].flatMap((tone) => {
      const from = resolve(semantic.gradient[tone].from.$value);
      const to = resolve(semantic.gradient[tone].to.$value);
      return [from, to]
        .map((stop) => ({ stop, ratio: contrast(toRgb(ink), toRgb(stop)) }))
        .filter(({ ratio }) => ratio < 4.5)
        .map(({ stop, ratio }) => `${tone}: ${ink} on ${stop} = ${ratio.toFixed(2)}:1`);
    });
    expect(failures).toEqual([]);
  });
});
