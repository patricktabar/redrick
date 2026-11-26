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
