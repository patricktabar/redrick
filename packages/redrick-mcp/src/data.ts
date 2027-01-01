import { readFileSync, readdirSync } from 'node:fs';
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

const documentsDir = fileURLToPath(new URL('../../redrick-agents/', import.meta.url));

/** The two agent documents, read from the package that ships them rather than copied into the server. */
export function loadDocument(name: 'AGENTS.md' | 'DESIGN.md'): string {
  return readFileSync(new URL(name, `file://${documentsDir}`), 'utf8');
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

const editDistance = (a: string, b: string): number => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const saved = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = saved;
    }
  }
  return row[b.length]!;
};

/**
 * Closest families for an id an agent typed from memory. A near-miss is the normal case
 * ("tabs-nav" vs "tabs", "combobox" vs "combo-box"); a dead-end error is a wasted turn.
 */
export function suggestFamilies(input: string, limit = 4): string[] {
  const query = input.trim().toLowerCase();
  if (!query) return [];
  const queryTokens = query.split(/[^a-z0-9]+/).filter(Boolean);
  return registry
    .map((family) => {
      const names = [family.id, family.name.toLowerCase(), ...family.aliases.map((alias) => alias.toLowerCase())];
      let score = 0;
      for (const name of names) {
        if (name === query) score = Math.max(score, 120);
        if (name.includes(query) || query.includes(name)) score = Math.max(score, 70);
        const distance = editDistance(query, name);
        score = Math.max(score, Math.max(0, 14 - distance) * 4);
        const nameTokens = name.split(/[^a-z0-9]+/).filter(Boolean);
        const overlap = queryTokens.filter((token) => nameTokens.includes(token)).length;
        score = Math.max(score, overlap * 12);
      }
      return { id: family.id, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.id);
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
    /** Neutral-ramp chroma multiplier the family was generated with; absent means the palette's tint. */
    neutralChroma?: number;
  }[];
  variants: PresetVariant[];
}

const presetsPath = fileURLToPath(new URL('../../redrick-tokens/presets/manifest.json', import.meta.url));

/**
 * Consumer mappings: a legacy app's semantic classes → Redrick tokens.
 *
 * This is data, not documentation — check_snippet reads it and the resource
 * `redrick://mappings/{consumer}` serves it. A new consumer is a new JSON file next to franco.json,
 * never a fork of the server.
 */
export interface ClassMapping {
  properties?: Record<string, string>;
  note?: string;
}

export interface ConsumerMapping {
  consumer: string;
  description?: string;
  classes: Record<string, ClassMapping>;
  /** Utility classes that carry no colour or type decision and need no mapping. */
  passthrough?: string[];
}

/**
 * Inventory snapshots, one per released version: the family list and its statuses as that version shipped.
 * `diff_families` compares against one of these — the running registry cannot remember what it used to be.
 */
const inventoryDirs = [
  new URL('../inventory/', import.meta.url),
  new URL('../content/inventory/', import.meta.url),
];

export interface InventoryFamily {
  id: string;
  name: string;
  tier: string;
  parts: string[];
  axes: Record<string, boolean>;
  status: string;
  vars: string[];
}

export interface InventorySnapshot {
  version: string;
  generatedFrom: string;
  families: InventoryFamily[];
}

const inventoryCache = new Map<string, InventorySnapshot | null>();

export function loadInventory(version: string): InventorySnapshot | null {
  if (inventoryCache.has(version)) return inventoryCache.get(version) ?? null;
  let snapshot: InventorySnapshot | null = null;
  for (const dir of inventoryDirs) {
    try {
      snapshot = JSON.parse(readFileSync(fileURLToPath(new URL(`${version}.json`, dir)), 'utf8')) as InventorySnapshot;
      break;
    } catch {
      continue;
    }
  }
  inventoryCache.set(version, snapshot);
  return snapshot;
}

/** The running package version — the "to" side of a diff. */
export function currentVersion(): string {
  return (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;
}

export function listInventoryVersions(): string[] {
  const seen = new Set<string>();
  for (const dir of inventoryDirs) {
    try {
      for (const file of readdirSync(fileURLToPath(dir))) {
        if (file.endsWith('.json')) seen.add(file.replace(/\.json$/, ''));
      }
    } catch {
      continue;
    }
  }
  return [...seen].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** The newest snapshot shipped with the package — the latest release available to diff against. */
export function latestInventory(): InventorySnapshot | null {
  const versions = listInventoryVersions();
  const latest = versions[versions.length - 1];
  return latest ? loadInventory(latest) : null;
}

const mappingDirs = [
  // the checked-in source wins in a checkout, so editing a mapping needs no rebuild
  new URL('../mappings/', import.meta.url),
  // and this is what an install has
  new URL('../content/mappings/', import.meta.url),
];

const mappingCache = new Map<string, ConsumerMapping | null>();

export function listMappingConsumers(): string[] {
  const seen = new Set<string>();
  for (const dir of mappingDirs) {
    try {
      for (const file of readdirSync(fileURLToPath(dir))) {
        if (file.endsWith('.json')) seen.add(file.replace(/\.json$/, ''));
      }
    } catch {
      continue;
    }
  }
  return [...seen].sort();
}

export function loadMapping(consumer: string): ConsumerMapping | null {
  if (mappingCache.has(consumer)) return mappingCache.get(consumer) ?? null;
  let mapping: ConsumerMapping | null = null;
  for (const dir of mappingDirs) {
    try {
      mapping = JSON.parse(readFileSync(fileURLToPath(new URL(`${consumer}.json`, dir)), 'utf8')) as ConsumerMapping;
      break;
    } catch {
      continue;
    }
  }
  mappingCache.set(consumer, mapping);
  return mapping;
}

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
/**
 * The prose lives in `content/docs` — the folder the site renders and Storybook includes. The `.mdx`
 * paths stay as a fallback for a checkout from before the split, where they still hold the text.
 */
const docsSources: Array<{ dir: URL; ext: string }> = [
  { dir: new URL('../../../content/docs/components/', import.meta.url), ext: '.md' },
  { dir: new URL('../content/docs/components/', import.meta.url), ext: '.md' },
  { dir: new URL('../../../apps/docs/stories/', import.meta.url), ext: '.mdx' },
  { dir: new URL('../content/stories/', import.meta.url), ext: '.mdx' },
];

const guideSources: Array<{ dir: URL; ext: string }> = [
  { dir: new URL('../../../content/docs/guides/', import.meta.url), ext: '.md' },
  { dir: new URL('../content/docs/guides/', import.meta.url), ext: '.md' },
  { dir: new URL('../../../apps/docs/stories/guides/', import.meta.url), ext: '.mdx' },
  { dir: new URL('../content/stories/guides/', import.meta.url), ext: '.mdx' },
];

/** Pattern pages rendered in the docs site and Storybook, distinct from the archetype briefs in docs/patterns. */
const patternDocSources: Array<{ dir: URL; ext: string }> = [
  { dir: new URL('../../../content/docs/patterns/', import.meta.url), ext: '.md' },
  { dir: new URL('../content/docs/patterns/', import.meta.url), ext: '.md' },
];

const patternsDirs = [
  new URL('../../../docs/patterns/', import.meta.url),
  new URL('../../docs/patterns/', import.meta.url),
  new URL('../content/patterns/', import.meta.url),
];

const analysisDirs = [
  new URL('../../../docs/analysis/', import.meta.url),
  new URL('../../docs/analysis/', import.meta.url),
  new URL('../content/analysis/', import.meta.url),
];

function readFirst(dirs: URL[], file: string): string | null {
  for (const dir of dirs) {
    try {
      return readFileSync(fileURLToPath(new URL(file, dir)), 'utf8');
    } catch {
      continue;
    }
  }
  return null;
}

function readFromSources(sources: Array<{ dir: URL; ext: string }>, file: string): string | null {
  for (const { dir, ext } of sources) {
    try {
      return readFileSync(fileURLToPath(new URL(`${file}${ext}`, dir)), 'utf8');
    } catch {
      continue;
    }
  }
  return null;
}

export function docsFor(id: string): string | null {
  return readFromSources(docsSources, id);
}

export function guideFor(id: string): string | null {
  return readFromSources(guideSources, id);
}

export function parityFor(): string | null {
  return readFirst(analysisDirs, 'component-parity.md');
}

/** The "Not yet" section of a family page, as bullets: the honest list of what the family does not do. */
export function notYetFor(id: string): string[] {
  const mdx = docsFor(id);
  if (!mdx) return [];
  const section = /^##\s+Not yet\s*$([\s\S]*?)(?=^##\s|$(?![\s\S]))/m.exec(mdx)?.[1] ?? '';
  const bullets: string[] = [];
  for (const line of section.split('\n')) {
    if (line.trim().startsWith('-')) bullets.push(line.replace(/^\s*-\s*/, '').trim());
    else if (bullets.length > 0 && line.trim()) bullets[bullets.length - 1] += ` ${line.trim()}`;
  }
  return bullets.map((bullet) => bullet.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim());
}

export interface GuideEntry {
  id: string;
  title: string;
}

/** Guides are the cross-family pages; their title is the first heading, not the filename. */
export function listGuides(): GuideEntry[] {
  for (const { dir, ext } of guideSources) {
    try {
      const folder = fileURLToPath(new URL('.', dir));
      return readdirSync(folder)
        .filter((file) => file.endsWith(ext))
        .map((file) => {
          // Both extensions: the guides are `.md` since the split, and the id is the filename without either —
          // an agent asking for `forms` should not have to know which file it came from.
          const id = file.replace(/\.mdx?$/, '');
          const text = readFileSync(`${folder}/${file}`, 'utf8');
          const title = /^#\s+(.+)$/m.exec(text)?.[1]?.trim() ?? id;
          return { id, title };
        })
        .sort((a, b) => a.id.localeCompare(b.id));
    } catch {
      continue;
    }
  }
  return [];
}

export interface DesignPattern {
  id: string;
  name: string;
  /** Words that should route an intent here, in priority order. */
  intent: string[];
  when: string;
  priority: string;
  sections: string[];
  rhythm: string;
  type: string;
  avoid: string[];
  checklist: string[];
  /** Ids from `_sources.md`: what the rules in this file were read from. */
  sources: string[];
  body: string;
}

/**
 * Page archetypes, read from `docs/patterns/`. This is the part of the server that knows how a page is
 * put together: the order of its blocks, the rhythm between them, the type roles, and what not to do.
 * It is authored knowledge, not inference — which is why it is a small number of files a person can fix.
 */
let patternsCache: DesignPattern[] | null = null;

export function loadPatterns(): DesignPattern[] {
  if (patternsCache) return patternsCache;
  const found: DesignPattern[] = [];
  for (const dir of patternsDirs) {
    let folder: string;
    try {
      folder = fileURLToPath(dir);
      readdirSync(folder);
    } catch {
      continue;
    }
    for (const file of readdirSync(folder)) {
      // `_` files are the index of sources, not a pattern.
      if (!file.endsWith('.md') || file.startsWith('_')) continue;
      const text = readFileSync(`${folder}/${file}`, 'utf8');
      const lines = text.split('\n');
      const name = /^#\s+(.+)$/m.exec(text)?.[1]?.trim() ?? file;
      const field = (key: string) =>
        new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(text)?.[1]?.trim() ?? '';
      const list = (key: string) =>
        field(key)
          .split(/\s*,\s*/)
          .map((entry) => entry.trim())
          .filter(Boolean);

      // `sections:` is a numbered list and `checklist:` a bulleted one; both end at the next blank line
      // followed by a heading or field, so a small line walker is enough.
      const block = (key: string, bullet: RegExp): string[] => {
        const start = lines.findIndex((line) => line.startsWith(`${key}:`));
        if (start === -1) return [];
        const out: string[] = [];
        for (const line of lines.slice(start + 1)) {
          if (bullet.test(line)) out.push(line.replace(bullet, '').trim());
          else if (line.trim() === '') break;
          else break;
        }
        return out;
      };

      found.push({
        id: file.replace(/\.md$/, ''),
        name,
        // The intent line is a word list separated by spaces (`intent: record detail review send`), not commas.
        intent: field('intent').split(/\s+/).filter(Boolean),
        when: field('when'),
        priority: field('priority'),
        sections: block('sections', /^\d+\.\s+/),
        rhythm: field('rhythm'),
        type: field('type'),
        avoid: list('avoid'),
        checklist: block('checklist', /^-\s+/),
        sources: list('sources'),
        body: text,
      });
    }
    break;
  }
  patternsCache = found.sort((a, b) => a.name.localeCompare(b.name));
  return patternsCache;
}

export interface PatternSource {
  id: string;
  title: string;
  url: string;
}

/** The citation index: `- \`id\` — Title, Publisher — https://…`. Unlisted ids resolve to themselves. */
export function loadSources(): Record<string, PatternSource> {
  const map: Record<string, PatternSource> = {};
  for (const dir of patternsDirs) {
    let text: string;
    try {
      text = readFileSync(`${fileURLToPath(dir)}/_sources.md`, 'utf8');
    } catch {
      continue;
    }
    for (const line of text.split('\n')) {
      const match = /^-\s+`([a-z0-9-]+)`\s+—\s+(.+?)\s+—\s+(https?:\S+)$/.exec(line.trim());
      if (!match) continue;
      const [, id, title, url] = match;
      map[id!] = { id: id!, title: title!.replace(/\s+/g, ' '), url: url! };
    }
    break;
  }
  return map;
}

export interface DocSection {
  source: 'component' | 'guide' | 'analysis' | 'pattern';
  id: string;
  title: string;
  heading: string;
  text: string;
}

/**
 * A flat, section-level index rather than whole files: an agent asking "how do I show a busy button"
 * should get the paragraph, not eight pages to read. Built once, then searched in memory.
 */
let sectionsCache: DocSection[] | null = null;

export function loadDocsIndex(): DocSection[] {
  if (sectionsCache) return sectionsCache;
  const sections: DocSection[] = [];
  const collect = (dirs: URL[], source: DocSection['source'], sub = '') => {
    for (const dir of dirs) {
      try {
        const folder = fileURLToPath(new URL(sub, dir));
        for (const file of readdirSync(folder)) {
          if (!file.endsWith('.mdx') && !file.endsWith('.md')) continue;
          const id = file.replace(/\.mdx$/, '').replace(/\.md$/, '');
          const text = readFileSync(`${folder}/${file}`, 'utf8');
          const title = /^#\s+(.+)$/m.exec(text)?.[1]?.trim() ?? id;
          const parts = text.split(/\n(?=##\s)/);
          for (const part of parts) {
            const heading = /^#{1,2}\s+(.+)$/m.exec(part)?.[1]?.trim() ?? title;
            sections.push({ source, id, title, heading, text: part.trim() });
          }
        }
        break;
      } catch {
        continue;
      }
    }
  };
  collect(patternsDirs, 'pattern');
  collect(
    patternDocSources.map(({ dir }) => dir),
    'pattern',
  );
  // collect already accepts both extensions, so the sources are just their directories.
  collect(
    docsSources.map(({ dir }) => dir),
    'component',
  );
  collect(
    guideSources.map(({ dir }) => dir),
    'guide',
  );
  collect(analysisDirs, 'analysis');
  sectionsCache = sections;
  return sections;
}
