#!/usr/bin/env node
/**
 * Generates the token-driven foundation pages for Storybook.
 *
 * The tables are read from the built tokens CSS, so a token rename lands in the docs the next time
 * this runs — the alternative is hand-copied values that drift silently. Prose guides live in
 * apps/docs/stories/guides/*.mdx and are not touched by this script.
 *
 * Usage: node tools/foundations.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const css = readFileSync(join(root, 'packages/redrick-tokens/dist/tokens.css'), 'utf8');
const outDir = join(root, 'apps/docs/stories/guides');
mkdirSync(outDir, { recursive: true });

/**
 * `tokens.css` declares every token twice: once in `@layer rdk.tokens` — a palette for a build with no theme at all — and
 * again in `@layer rdk.theme.default`, which is what a reader of the docs actually gets. Reading the file flat, as this
 * script used to, listed both under one table with no caption, so `--rdk-color-accent-9` appeared twice with two different
 * values, and the first copy's swatch painted the *second* copy's colour because both swatches are `var()` and only one
 * declaration wins. The table contradicted itself, and it was the price of a placeholder nobody can see.
 *
 * So: parse by layer, let the cascade decide, and document the value that resolves. A token that only one layer declares
 * (density, the font scale) is untouched.
 */
const LAYER_ORDER = ['rdk.tokens', 'rdk.theme.default'];

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

const layerBlocks = (sheet) => {
  const src = stripComments(sheet);
  const blocks = [];
  const open = /@layer\s+([\w.-]+)\s*\{/g;
  let match;
  while ((match = open.exec(src)) !== null) {
    const start = open.lastIndex;
    let depth = 1;
    let i = start;
    while (i < src.length && depth > 0) {
      if (src[i] === '{') depth += 1;
      else if (src[i] === '}') depth -= 1;
      i += 1;
    }
    blocks.push({ layer: match[1], body: src.slice(start, i - 1) });
    open.lastIndex = i;
  }
  return blocks;
};

const rank = (layer) => (LAYER_ORDER.includes(layer) ? LAYER_ORDER.indexOf(layer) : -1);

const resolved = new Map();
for (const { layer, body } of layerBlocks(css).sort((a, b) => rank(a.layer) - rank(b.layer))) {
  for (const [, name, value] of body.matchAll(/(--rdk-[a-z0-9-]+)\s*:\s*([^;}]+);/g)) {
    resolved.set(name, { name, value: value.trim(), layer });
  }
}

const decls = [...resolved.values()].map(({ name, value }) => [name, value]);
const vars = new Map(decls);


const family = (prefix) =>
  decls.filter(([name]) => name.replace('--rdk-', '').startsWith(prefix)).map(([n, v]) => ({ name: n, value: v }));

const row = (cells) => `| ${cells.join(' | ')} |`;
const table = (head, rows) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

const swatch = (name) =>
  `<span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(${name})'}} />`;

const header = (title, blurb) => `import { Meta } from '@storybook/addon-docs/blocks';

<Meta title="${title}" />

# ${title.split('/').pop()}

${blurb}
`;

const pages = {};

// ---------------------------------------------------------------- Color
{
  const ramps = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'];
  const rampTables = ramps.map((ramp) => {
    const steps = family(`color-${ramp}-`).filter((t) => /-\d+$/.test(t.name));
    if (!steps.length) return '';
    return `### ${ramp}\n\n${table(
      ['Step', 'Value', '', 'Step', 'Value', ''],
      chunk(steps, 2).map((pair) =>
        pair.flatMap((s) => [`\`${s.name.replace('--rdk-', '')}\``, `\`${s.value}\``, swatch(s.name)]),
      ),
    )}\n`;
  });

  const semantic = family('color-').filter((t) => !/-(neutral|accent|success|warning|danger|info)-\d+$/.test(t.name));
  const toneHeads = [...new Set(family('tone-').map((t) => t.name.replace('--rdk-tone-', '').split('-')[0]))];

  pages['color'] = `${header(
    'Foundations/Color',
    'Every colour in Redrick is a 12-step ramp in OKLCH, exposed through semantic aliases. Component CSS reads the semantic tier; the ramps are for building themes, not for reaching past the contract.',
  )}
## How the three tiers work

| Tier | Example | Who uses it |
| --- | --- | --- |
| Primitive ramp | \`--rdk-color-neutral-5\` | theme authors, the token build |
| Semantic alias | \`--rdk-color-bg-canvas\` | component CSS |
| Component variable | \`--rdk-button-bg\` | consumers overriding one component |

## Ramps

These are the values the **default theme** resolves to — what you get from \`import '@patricktabar/redrick-react/styles.css'\`.
The ramps are also declared once more in the primitives layer, for a build that imports tokens without a theme at all; that
palette is a placeholder and is not what this page documents, because documenting a colour nobody sees is how a table ends up
contradicting its own swatches.

${rampTables.join('\n')}
## Semantic colours

${table(
  ['Token', 'Points at', 'Sample'],
  semantic.map((t) => [`\`${t.name}\``, `\`${t.value}\``, swatch(t.name)]),
)}

## Tones

Each tone exposes six roles, so an emphasis can be tinted without losing contrast:
\`subtle\`, \`subtle-hover\`, \`border\`, \`solid\`, \`solid-hover\` and \`text\`.

${table(
  ['Tone', 'Roles'],
  toneHeads.map((head) => [`\`${head}\``, family(`tone-${head}-`).length + ' variables']),
)}

## Chart palette

Categorical series read chart.1–8 in order; a sequence (heatmap, ordered buckets) uses the accent ramp.

${table(
  ['Token', 'Value', 'Sample'],
  family('chart-')
    .filter((t) => /-\d+$/.test(t.name))
    .map((t) => [`\`${t.name}\``, `\`${t.value}\``, swatch(t.name)]),
)}

${table(
  ['Token', 'Points at'],
  family('chart-')
    .filter((t) => !/-\d+$/.test(t.name))
    .map((t) => [`\`${t.name}\``, `\`${t.value}\``]),
)}

## Rules

- A component never names a ramp step. If a component needs a new colour, add a semantic alias first.
- Text on a \`*-solid\` fill uses the matching \`*-on-solid\` token; the pairs are contrast-checked by the theme generator.
- Dark mode re-points the ramps inside \`[data-rdk-theme='redrick-dark']\` and every semantic alias follows through \`var()\`.
`;
}

// ---------------------------------------------------------------- Typography
{
  const sizes = family('font-size-');
  const weights = family('font-weight-');
  const families = family('font-family-').filter((t) => !t.name.includes('fallback'));
  const roles = [...new Set(family('font-size-').map((t) => t.name.replace('--rdk-font-size-', '')))].filter((r) =>
    /^(display|headline|title|body|label|code)/.test(r),
  );

  pages['typography'] = `${header(
    'Foundations/Typography',
    'Type is role-based: a component asks for `body-md` or `label-lg`, never for 14px. Sizes are rem, line-heights are unitless, and the whole scale multiplies by `--rdk-scale-font`.',
  )}
## Families

${table(
  ['Token', 'Stack'],
  families.map((t) => [`\`${t.name}\``, `\`${t.value}\``]),
)}

## Role scale

${table(
  ['Role', 'Size', 'Line height', 'Weight'],
  roles.map((role) => [
    `\`${role}\``,
    `\`${vars.get(`--rdk-font-size-${role}`) ?? '—'}\``,
    `\`${vars.get(`--rdk-line-height-${role}`) ?? '—'}\``,
    `\`${vars.get(`--rdk-font-weight-${role}`) ?? '—'}\``,
  ]),
)}

## Raw steps

${table(
  ['Step', 'Size'],
  sizes
    .filter((t) => !roles.includes(t.name.replace('--rdk-font-size-', '')))
    .map((t) => [`\`${t.name}\``, `\`${t.value}\``]),
)}

## Weights

${table(
  ['Token', 'Value'],
  weights.map((t) => [`\`${t.name}\``, t.value]),
)}

## Rules

- Line-height is unitless so it scales with whatever font size is applied; never set a px line-height.
- A heading level is not a size: \`Heading\` takes \`level\` and \`size\` as separate props, so the outline stays honest.
- Without a loaded webfont the stack falls back to system UI, which changes metrics — always check the fallback in Storybook.
`;
}

// ---------------------------------------------------------------- Spacing, radius, density
{
  const space = family('space-');
  const radius = family('radius-');
  const scales = family('scale-');

  pages['spacing'] = `${header(
    'Foundations/Spacing & Radius',
    'One 4px-based space scale and one radius scale, both multiplied by density variables so a whole surface can tighten without touching a single component rule.',
  )}
## Space

${table(
  ['Token', 'Definition'],
  space.map((t) => [`\`${t.name}\``, `\`${t.value}\``]),
)}

## Radius

${table(
  ['Token', 'Definition', 'Use'],
  radius.map((t) => [
    `\`${t.name}\``,
    `\`${t.value}\``,
    t.name.includes('control')
      ? 'any interactive control'
      : t.name.includes('surface')
        ? 'cards, popovers, dialogs'
        : t.name.includes('pill')
          ? 'tags, switches, progress tracks'
          : 'as named',
  ]),
)}

## Density

${table(
  ['Token', 'Default', 'Tight UI'],
  scales.map((t) => [
    `\`${t.name}\``,
    t.value,
    t.name === '--rdk-scale-space' ? '0.875' : t.name === '--rdk-scale-radius' ? '0.75' : '1',
  ]),
)}

Setting \`data-rdk-density="compact"\` on a container re-points these three variables; every component follows because it multiplies by them.
`;
}

// ---------------------------------------------------------------- Elevation, motion
{
  const shadows = family('elevation-');
  const durations = family('duration-');
  const easings = family('easing-');
  const glass = [...family('glass-'), ...family('blur-')];

  pages['elevation'] = `${header(
    'Foundations/Elevation & Motion',
    'Three elevation levels, five durations and three easings. Motion is a state change you can hear coming, never decoration; every animated property is disabled under `prefers-reduced-motion`.',
  )}
## Elevation

${table(
  ['Token', 'Definition', 'Use'],
  shadows.map((t) => [
    `\`${t.name}\``,
    `\`${t.value}\``,
    t.name.includes('overlay')
      ? 'popovers, dialogs, toasts'
      : t.name.includes('inset')
        ? 'inner ring on inputs'
        : t.name.includes('ring-cue-width')
          ? 'the clearance the cue ring needs — equals its own width'
          : t.name.includes('ring-cue-soft')
            ? 'the same cue at half strength, for a bordered field'
            : t.name.includes('ring-cue')
              ? 'the current-state cue, outside the box'
              : 'raised cards',
  ]),
)}

## Duration

${table(
  ['Token', 'Value', 'Use'],
  durations.map((t) => [
    `\`${t.name}\``,
    t.value,
    t.name.includes('instant')
      ? 'state swaps that must not read as animation'
      : t.name.includes('fast')
        ? 'hover, focus'
        : t.name.includes('base')
          ? 'default transition'
          : 'entering overlays',
  ]),
)}

## Easing

${table(
  ['Token', 'Value'],
  easings.map((t) => [`\`${t.name}\``, `\`${t.value}\``]),
)}

## Glass

${table(
  ['Token', 'Value'],
  glass.map((t) => [`\`${t.name}\``, `\`${t.value}\``]),
)}

## Rules

- Animate \`opacity\`, \`translate\`, \`scale\` and \`inline-size\` — not \`all\`. \`transition: all\` is a bug report waiting to happen.
- Enter faster than you exit, and never longer than \`--rdk-duration-slow\` for a UI transition.
- A modal that animates for 400ms feels broken on the second open.
`;
}

// ---------------------------------------------------------------- Z-index
{
  const z = family('z-index-');
  pages['z-index'] = `${header(
    'Foundations/Z-index',
    'Stacking is named by role, not by number. Components never invent a z-index; a new surface takes the next unused role and the scale is re-cut if it runs out.',
  )}
${table(
  ['Token', 'Value', 'Who sits here'],
  z.map((t) => [`\`${t.name}\``, t.value, t.name.replace('--rdk-z-index-', '').replace('-', ' ')]),
)}

Only overlays create a new stacking context. A card that needs to sit above a sibling is a layout bug, not a z-index request.
`;
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out.filter((c) => c.length === size);
}

for (const [slug, body] of Object.entries(pages)) {
  writeFileSync(join(outDir, `${slug}.mdx`), body);
  console.log(`wrote guides/${slug}.mdx`);
}
