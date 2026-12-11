/**
 * Regenerates the preset library: 14 families × light/dark = 28 audited variants.
 *
 * Each preset is written as a DTCG override file next to the base tokens, and the manifest is rebuilt
 * from the same list so a theme file can never exist without an entry. Run with:
 *   node tools/presets.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { generateTheme, type ThemeFacetsInput } from '../packages/redrick-themes/src/index.ts';

interface Family {
  id: string;
  name: string;
  palette: NonNullable<ThemeFacetsInput['palette']>;
  /** Neutral-ramp chroma multiplier; absent means the palette's own tint (every older family). */
  neutralChroma?: number;
}

const FAMILIES: Family[] = [
  { id: 'redrick', name: 'Redrick', palette: { neutral: '#6f6764', accent: '#cc2936' } },
  // Warm paper and terracotta: the atelier brief (Autumn / clay direction).
  {
    id: 'atelier',
    name: 'Atelier',
    palette: { neutral: '#887052', accent: '#c25e3e', success: '#7a8a3c' },
  },
  { id: 'kanagawa', name: 'Kanagawa', palette: { neutral: '#54546d', accent: '#7e9cd8' } },
  { id: 'rose-pine', name: 'Rosé Pine', palette: { neutral: '#575279', accent: '#eb6f92' } },
  { id: 'forest', name: 'Forest', palette: { neutral: '#5b6660', accent: '#2f9e44' } },
  { id: 'ember', name: 'Ember', palette: { neutral: '#6b625c', accent: '#e8590c' } },
  { id: 'ocean', name: 'Ocean', palette: { neutral: '#5c6770', accent: '#0c8599' } },
  { id: 'plum', name: 'Plum', palette: { neutral: '#6b6470', accent: '#9c36b5' } },
  { id: 'slate', name: 'Slate', palette: { neutral: '#64748b', accent: '#3b5bdb' } },
  { id: 'sand', name: 'Sand', palette: { neutral: '#78716c', accent: '#b8860b' } },
  { id: 'crimson', name: 'Crimson', palette: { neutral: '#6d646c', accent: '#c2255c' } },
  { id: 'carbon', name: 'Carbon', palette: { neutral: '#3f4a48', accent: '#0ca678' } },
  { id: 'violet', name: 'Violet', palette: { neutral: '#71717a', accent: '#7048e8' } },
  // The neutral reference: a true grey next to an accent, at chroma 0. Deliberately the opposite end of
  // the range from atelier and ember.
  { id: 'vercel', name: 'Vercel', palette: { neutral: '#737373', accent: '#0070f3' }, neutralChroma: 0 },
];

const SCHEMES = ['light', 'dark'] as const;
const TONES = ['neutral', 'accent', 'danger', 'success', 'warning', 'info'] as const;

type Node = { [key: string]: Node | { $type: string; $value: string; $description?: string } };

const setPath = (root: Node, path: string[], value: { $type: string; $value: string }) => {
  let node = root;
  for (const key of path.slice(0, -1)) {
    node[key] ??= {};
    node = node[key] as Node;
  }
  node[path[path.length - 1]!] = value;
};

const root = new URL('..', import.meta.url).pathname;
const presetsDir = `${root}packages/redrick-tokens/presets`;

const families: {
  id: string;
  name: string;
  defaults: Record<string, string>;
  palette: { neutral: string; accent: string };
  neutralChroma?: number;
}[] = [];
const variants: { id: string; family: string; scheme: string; file: string }[] = [];
const failures: string[] = [];

for (const family of FAMILIES) {
  const defaults: Record<string, string> = {};
  for (const scheme of SCHEMES) {
    const id = `${family.id}-${scheme}`;
    const theme = generateTheme({
      id,
      name: `${family.name} ${scheme}`,
      scheme,
      palette: family.palette,
      ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
    });

    const tree: Node = { color: {} };
    for (const tone of TONES) {
      for (let step = 1; step <= 12; step += 1) {
        const value = theme.tokens[`color.${tone}.${step}`];
        if (value) setPath(tree, ['color', tone, String(step)], { $type: 'color', $value: value });
      }
    }
    for (const [path, value] of Object.entries(theme.tokens)) {
      if (path.startsWith('color.') && path.split('.').length === 3) continue; // ramps above
      if (!path.startsWith('color.') && !path.startsWith('tone.') && !path.startsWith('chart.')) continue;
      setPath(tree, path.split('.'), { $type: 'color', $value: value });
    }

    mkdirSync(`${presetsDir}/${family.id}`, { recursive: true });
    writeFileSync(`${presetsDir}/${family.id}/${scheme}.json`, `${JSON.stringify(tree, null, 2)}\n`);
    defaults[scheme] = id;
    variants.push({ id, family: family.id, scheme, file: `${family.id}/${scheme}.json` });
    if (!theme.audit.ok) failures.push(id);
  }
  families.push({
    id: family.id,
    name: family.name,
    defaults,
    palette: { neutral: family.palette.neutral!, accent: family.palette.accent! },
    ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
  });
}

writeFileSync(`${presetsDir}/manifest.json`, `${JSON.stringify({ families, variants }, null, 2)}\n`);

console.log(`[presets] wrote ${variants.length} variants across ${families.length} families`);
if (failures.length) {
  console.error(`[presets] audit failed: ${failures.join(', ')}`);
  process.exitCode = 1;
}
