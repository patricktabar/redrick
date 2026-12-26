import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { SURFACE_LADDER } from '../redrick-themes/src/palette.ts';
import { writeDefaultTheme } from './default-theme.mjs';
import postcss from 'postcss';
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

/**
 * The focus ring has one job the hover wash does not: it has to be *identified*, so it answers to the 3:1
 * non-text floor against the surface it is drawn on, not to "one step lighter than the fill".
 *
 * accent-8 measured 2.98:1 on the ember-dark canvas and 2.98:1 on jade's light neutral-3 — the same failure mirrored,
 * so moving dark alone would have left two light presets under the floor. Measured across all thirteen presets and both
 * schemes, accent-9 is the first step that clears it everywhere: worst case 3.94:1 (jade light), against 2.87 for the
 * lowest accent-8 case. One step for both schemes is a rule; a per-preset exception list is not.
 */
const focusRing = () => '{color.accent.9}';

for (const variant of manifest.variants) {
  /*
   * `color-scheme` belongs to the block, not to the page: a theme file has to carry it or a dark
   * variant leaves native controls, scrollbars and `light-dark()` on the light scheme — the one part
   * of "dark" the ramp cannot paint.
   */
  /*
   * One selector, one block. A second block used to repeat every declaration under
   * `[data-rdk-palette][data-rdk-scheme]` — the same bytes twice, because a family's default variant
   * *is* its own light and dark. Nothing ever documented that attribute pair and nothing used it: the
   * only thing guarding it was a test asserting the two blocks were equal. A theme is named by
   * `data-rdk-theme`; a consumer that wants family+scheme maps the pair onto the id the manifest already
   * publishes.
   */
  const declarations = [`color-scheme: ${variant.scheme}`];
  const blocks = [
    { selector: `[data-rdk-theme="${variant.id}"]`, layer: 'rdk.theme.variant', declarations },
  ];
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
  /*
   * The label role is the family's own second voice — an overline, a section label, an eyebrow. Each preset carries a
   * support colour computed from its own accent, and the semantic alias points there, so the label belongs to the family
   * it is printed in. The base sheet keeps accent-9 so a theme-less build still resolves.
   */
  if (themeTokens.color.support) {
    themeTokens.color.fg = {
      ...themeTokens.color.fg,
      label: { $type: 'color', $value: '{color.support.10}' },
    };
  }
  /*
   * The focus ring has to be *identified*, so it answers to the 3:1 non-text floor rather than to "one step lighter than
   * the fill". accent-8 measured 2.98:1 on ember's dark canvas and on jade's light one; accent-9 is the first step that
   * clears the floor in every preset and both schemes.
   */
  themeTokens.color.focus = {
    ...themeTokens.color.focus,
    ring: { $type: 'color', $value: focusRing() },
  };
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

// 4b. the default theme is the default: :root carries it, so tokens.css alone is enough.
writeDefaultTheme(
  new URL('./dist/tokens.css', import.meta.url),
  new URL('./dist/themes/redrick-light.css', import.meta.url),
);

/**
 * A dist that does not parse cannot be shipped. The default-theme block is assembled by hand, and 0.3.0
 * went out with one `}` too many: `tokens.css` was unparseable for any consumer that runs a real parser
 * (Tailwind v4 stopped on `Missing opening {`), while every token still resolved in a browser that
 * tolerates it.
 */
const cssFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const url = new URL(entry.name, dir);
    if (entry.isDirectory()) return cssFiles(new URL(`${entry.name}/`, dir));
    return entry.name.endsWith('.css') ? [url] : [];
  });

for (const file of cssFiles(new URL('./dist/', import.meta.url))) {
  const css = readFileSync(file, 'utf8');
  let depth = 0;
  for (const char of css) {
    if (char === '{') depth += 1;
    else if (char === '}') depth -= 1;
    if (depth < 0) throw new Error(`${file.pathname}: a closing brace with nothing to close`);
  }
  if (depth !== 0) throw new Error(`${file.pathname}: ${depth} unclosed block(s)`);
  try {
    postcss.parse(css, { from: file.pathname });
  } catch (error) {
    throw new Error(`${file.pathname}: ${error.message}`, { cause: error });
  }
}

console.log('[tokens] done');

// 5. DESIGN.md — the same tokens in the schema agents and design tools read, written to dist and to the repo
// root. Last, because it reads dist/tokens.json.
await import('./design-md.mjs');
