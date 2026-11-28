import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { StyleDictionary } from './formats.mjs';
import { config, jsonConfig, mergeTokens } from './formats.mjs';

const readJson = (relative) => JSON.parse(readFileSync(new URL(relative, import.meta.url), 'utf8'));
const tokenFiles = readdirSync(new URL('./tokens/', import.meta.url))
  .filter((file) => file.endsWith('.json'))
  .map((file) => readJson(`./tokens/${file}`));
const baseTokens = tokenFiles.reduce((acc, tree) => mergeTokens(acc, tree), {});

const manifest = JSON.parse(readFileSync(new URL('./presets/manifest.json', import.meta.url), 'utf8'));

// 1. base tokens: primitives + semantic defaults on :root
await new StyleDictionary(
  config({
    source: ['tokens/**/*.json'],
    destination: 'tokens.css',
    blocks: [{ selector: ':root', layer: 'rdk.tokens' }],
  }),
).buildAllPlatforms();

// 2. machine-readable artifact (MCP, coverage, studio)
await new StyleDictionary(jsonConfig({ source: ['tokens/**/*.json'], destination: 'tokens.json' })).buildAllPlatforms();

// 3. one self-contained file per theme variant
const defaults = new Map();
for (const family of manifest.families) {
  for (const [scheme, id] of Object.entries(family.defaults)) defaults.set(`${family.id}:${scheme}`, id);
}

for (const variant of manifest.variants) {
  const blocks = [{ selector: `[data-rdk-theme="${variant.id}"]`, layer: 'rdk.theme.variant' }];
  for (const [key, id] of defaults) {
    if (id !== variant.id) continue;
    const [family, scheme] = key.split(':');
    blocks.push({ selector: `[data-rdk-palette="${family}"][data-rdk-scheme="${scheme}"]`, layer: 'rdk.theme.family' });
  }
  const themeTokens = mergeTokens(baseTokens, readJson(`./presets/${variant.file}`));
  await new StyleDictionary(
    config({ tokens: themeTokens, destination: `themes/${variant.id}.css`, blocks }),
  ).buildAllPlatforms();
  console.log(`[tokens] theme ${variant.id}`);
}

// 4. one import for every variant, so an app can offer a theme switcher without 24 imports
writeFileSync(
  new URL('./dist/themes/index.css', import.meta.url),
  `${manifest.variants.map((variant) => `@import './${variant.id}.css';`).join('\n')}\n`,
);
// 5. the manifest ships too: a switcher needs ids, families and schemes, not a copied list
writeFileSync(new URL('./dist/presets.json', import.meta.url), `${JSON.stringify(manifest, null, 2)}\n`);

console.log('[tokens] done');
