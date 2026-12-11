import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { SURFACE_LADDER } from '../redrick-themes/src/palette.ts';
import { emitThemePair } from '../redrick-themes/src/index.ts';
import { writeDefaultTheme } from './default-theme.mjs';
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

// 2. density: spacing only, and through it every control height
const spaceScale = baseTokens.scale.space.$value;
const densityBlock = (id, factor, controls) =>
  `[data-rdk-density='${id}'] {\n  --rdk-scale-space: ${spaceScale * factor}; /* ${controls}px controls */\n}`;
writeFileSync(
  new URL('./dist/density.css', import.meta.url),
  [
    '/**',
    ' * Density scales space only: control heights, paddings and gaps. Type size and radii stay fixed,',
    ' * because shrinking text to fit more rows trades density for readability.',
    ' * Deliberately unlayered: theme presets set --rdk-scale-space inside @layer rdk.theme.variant, and',
    ' * an unlayered rule outranks every layer, so a preset cannot pin the scale back to 1.',
    ' * Load after tokens.css. The default (no attribute) is comfortable.',
    ' */',
    densityBlock('compact', 0.875, Math.round(32 * spaceScale * 0.875)),
    densityBlock('comfortable', 1, Math.round(32 * spaceScale)),
    densityBlock('spacious', 1.125, Math.round(32 * spaceScale * 1.125)),
    '',
  ].join('\n'),
);

// 3. machine-readable artifact (MCP, coverage, studio)
await new StyleDictionary(jsonConfig({ source: ['tokens/**/*.json'], destination: 'tokens.json' })).buildAllPlatforms();

// 4. one self-contained file per theme variant
const defaults = new Map();
for (const family of manifest.families) {
  for (const [scheme, id] of Object.entries(family.defaults)) defaults.set(`${family.id}:${scheme}`, id);
}

/**
 * The surface ladder is per scheme, because a ramp ascends away from the page in both: light puts the
 * page at step 2 and cards at 1, dark puts the page at 1 and lifts surfaces to 2 and overlays to 3.
 * Dark has no step below the canvas, so a sunken area there is the canvas plus a border.
 */
const surfaceLadder = (scheme) =>
  Object.fromEntries(
    Object.entries(SURFACE_LADDER[scheme]).map(([role, step]) => [role, `{color.neutral.${step}}`]),
  );

/**
 * A tooltip stays dark in both schemes — it annotates the UI instead of belonging to it — but the tone moves:
 * light uses step 11 against a light page, dark uses step 6 so it lifts off the canvas instead of sinking
 * into it.
 */
const tooltipTones = (scheme) =>
  scheme === 'dark'
    ? { bg: '{color.neutral.6}', fg: '{color.neutral.12}' }
    : { bg: '{color.neutral.12}', fg: '{color.neutral.1}' };

for (const variant of manifest.variants) {
  const blocks = [{ selector: `[data-rdk-theme="${variant.id}"]`, layer: 'rdk.theme.variant' }];
  for (const [key, id] of defaults) {
    if (id !== variant.id) continue;
    const [family, scheme] = key.split(':');
    blocks.push({ selector: `[data-rdk-palette="${family}"][data-rdk-scheme="${scheme}"]`, layer: 'rdk.theme.family' });
  }
  const themeTokens = mergeTokens(baseTokens, readJson(`./presets/${variant.file}`));
  const ladder = surfaceLadder(variant.scheme);
  themeTokens.color.bg = {
    ...themeTokens.color.bg,
    ...Object.fromEntries(Object.entries(ladder).map(([role, value]) => [role, { $type: 'color', $value: value }])),
  };
  const tooltip = tooltipTones(variant.scheme);
  themeTokens.color.tooltip = {
    bg: { $type: 'color', $value: tooltip.bg },
    fg: { $type: 'color', $value: tooltip.fg },
  };
  await new StyleDictionary(
    config({ tokens: themeTokens, destination: `themes/${variant.id}.css`, blocks }),
  ).buildAllPlatforms();
  console.log(`[tokens] theme ${variant.id}`);
}

// 3b. one stylesheet per theme family: light and dark in one file, keyed on the scheme attribute.
// Additive on purpose — the per-variant files above stay, so an app that imports one of them does not move.
for (const family of manifest.families) {
  const light = manifest.variants.find((variant) => variant.id === family.defaults.light);
  const dark = manifest.variants.find((variant) => variant.id === family.defaults.dark);
  if (!light || !dark) continue;
  const facets = (variant) => ({
    id: family.id,
    name: family.name,
    scheme: variant.scheme,
    palette: family.palette,
    ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
  });
  const pair = emitThemePair({ id: family.id, name: family.name, light: facets(light), dark: facets(dark) });
  writeFileSync(new URL(`./dist/themes/${family.id}.css`, import.meta.url), pair.css);
  console.log(`[tokens] pair ${family.id}`);
}

// 4. one import for every variant, so an app can offer a theme switcher without 24 imports
writeFileSync(
  new URL('./dist/themes/index.css', import.meta.url),
  `${manifest.variants.map((variant) => `@import './${variant.id}.css';`).join('\n')}\n`,
);
// 5. the manifest ships too: a switcher needs ids, families and schemes, not a copied list
writeFileSync(new URL('./dist/presets.json', import.meta.url), `${JSON.stringify(manifest, null, 2)}\n`);

// 4b. the default theme is the default: :root carries it, so tokens.css alone is enough.
writeDefaultTheme(
  new URL('./dist/tokens.css', import.meta.url),
  new URL('./dist/themes/redrick-light.css', import.meta.url),
);

console.log('[tokens] done');

// 5. DESIGN.md — the same tokens in the schema agents and design tools read, written to dist and to the repo
// root. Last, because it reads dist/tokens.json.
await import('./design-md.mjs');
