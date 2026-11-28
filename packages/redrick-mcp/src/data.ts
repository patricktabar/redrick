import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { registry, type FamilyEntry } from '@patricktabar/redrick-react/registry';

/**
 * Everything the server answers with comes from the built artifacts of the other packages — the
 * registry the coverage gate reads and the CSS the token build emits — so the server cannot drift
 * from the system it describes.
 */
const tokensCssPath = fileURLToPath(new URL('../../redrick-tokens/dist/tokens.css', import.meta.url));

export interface TokenEntry {
  name: string;
  value: string;
  group: string;
}

let cache: TokenEntry[] | null = null;

export function loadTokens(): TokenEntry[] {
  if (cache) return cache;
  const css = readFileSync(tokensCssPath, 'utf8');
  const entries: TokenEntry[] = [];
  for (const match of css.matchAll(/(--rdk-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    const name = match[1];
    const value = match[2];
    if (!name || !value) continue;
    entries.push({ name, value: value.trim(), group: name.replace('--rdk-', '').split('-')[0] ?? '' });
  }
  cache = entries;
  return entries;
}

export function listFamilies(): FamilyEntry[] {
  return registry;
}

export function findFamily(id: string): FamilyEntry | undefined {
  return registry.find((f) => f.id === id || f.name.toLowerCase() === id.toLowerCase());
}

/** The import specifier a consumer writes for a family, plus the stylesheet next to it. */
export function importSpecifier(family: FamilyEntry) {
  return {
    package: `@patricktabar/redrick-react/${family.id}`,
    styles: `@patricktabar/redrick-react/${family.id}/styles.css`,
    docs: `Components/${family.name}`,
  };
}

export function tokensFor(prefix?: string): TokenEntry[] {
  const all = loadTokens();
  return prefix ? all.filter((t) => t.name.startsWith(prefix.startsWith('--') ? prefix : `--rdk-${prefix}`)) : all;
}

export interface PresetVariant {
  id: string;
  family: string;
  scheme: string;
  file: string;
}

export interface PresetManifest {
  families: {
    id: string;
    name: string;
    defaults: Record<string, string>;
    palette?: { neutral: string; accent: string };
  }[];
  variants: PresetVariant[];
}

const presetsPath = fileURLToPath(new URL('../../redrick-tokens/presets/manifest.json', import.meta.url));

let presetsCache: PresetManifest | null = null;

export function loadPresets(): PresetManifest {
  if (!presetsCache) presetsCache = JSON.parse(readFileSync(presetsPath, 'utf8')) as PresetManifest;
  return presetsCache;
}

export function findPreset(id: string): PresetVariant | undefined {
  return loadPresets().variants.find((variant) => variant.id === id);
}

export function presetTokens(id: string): Record<string, string> {
  const variant = findPreset(id);
  if (!variant) return {};
  const file = fileURLToPath(new URL(`../../redrick-tokens/presets/${variant.file}`, import.meta.url));
  const tree = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  const flat: Record<string, string> = {};
  const walk = (node: unknown, path: string[]) => {
    if (!node || typeof node !== 'object') return;
    const record = node as Record<string, unknown>;
    if (typeof record.$value === 'string') {
      flat[path.join('.')] = record.$value;
      return;
    }
    for (const [key, value] of Object.entries(record)) walk(value, [...path, key]);
  };
  walk(tree, []);
  return flat;
}

/**
 * Docs pages live in the docs app, which is not part of the published package: the server reads them
 * from the repo when the docs checkout is next to the packages, and reports absence otherwise.
 */
export function docsFor(id: string): string | null {
  const candidates = [
    new URL(`../../../apps/docs/stories/${id}.mdx`, import.meta.url),
    new URL(`../../docs/stories/${id}.mdx`, import.meta.url),
  ];
  for (const candidate of candidates) {
    try {
      return readFileSync(fileURLToPath(candidate), 'utf8');
    } catch {
      continue;
    }
  }
  return null;
}
