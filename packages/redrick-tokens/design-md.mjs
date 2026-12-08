/**
 * DESIGN.md — the token set written in the schema agents and design tools read.
 *
 * Not hand-written: every value here comes from `dist/tokens.json`, so a token change shows up in the
 * document the moment the build runs. The shape follows the getdesign.md convention: YAML front matter with
 * `colors`, `typography`, `rounded`, `spacing` and `components`, where a component refers to a colour by
 * name (`{colors.ink}`) instead of repeating its value.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const tokens = JSON.parse(readFileSync(new URL('./dist/tokens.json', import.meta.url), 'utf8'));
const byPath = new Map(tokens.map((token) => [token.path, token.value]));

const get = (path, fallback = undefined) => byPath.get(path) ?? fallback;

/** `calc(0.875rem * var(--rdk-scale-font))` → `14px`, at the default font scale of 1. */
const px = (value) => {
  if (typeof value !== 'string') return value;
  const rem = value.match(/^calc\(([\d.]+)rem/);
  if (rem) return `${Math.round(Number(rem[1]) * 16 * 100) / 100}px`;
  // `calc(12px * var(--rdk-scale-radius))` is 12px at the default scale, which is what the document describes.
  const scaled = value.match(/^calc\(([\d.]+)px \* var\(--rdk-scale-[a-z]+\)\)$/);
  if (scaled) return `${Math.round(Number(scaled[1]) * 100) / 100}px`;
  // A semantic token often points at a primitive: resolve it, so the document holds numbers a tool can read.
  const alias = value.match(/^var\(--rdk-([a-z0-9-]+)\)$/);
  if (alias) {
    const path = alias[1].replace(/^space-/, 'space.').replace(/^font-size-/, 'fontSize.');
    const resolved = byPath.get(path);
    if (resolved && resolved !== value) return px(resolved);
  }
  return value;
};

/** A unitless line height is a ratio, not a length: the document wants the length. */
const lineHeightPx = (role) => {
  const value = get(`lineHeight.${role}`, get('lineHeight.normal'));
  const size = px(get(`fontSize.${role}`));
  if (/^[\d.]+$/.test(String(value)) && typeof size === 'string' && size.endsWith('px')) {
    return `${Math.round(Number(size.replace('px', '')) * Number(value) * 10) / 10}px`;
  }
  return px(value);
};

const weight = (role) => Number(get(`fontWeight.${role}`, get('fontWeight.regular', 400)));

// ── both schemes, read from the emitted default variant so the document describes the theme a consumer
// actually applies rather than the bare :root fallback (which is the primitive grey ramp) ───────────
const lightCss = readFileSync(new URL('./dist/themes/redrick-light.css', import.meta.url), 'utf8');
const darkCss = readFileSync(new URL('./dist/themes/redrick-dark.css', import.meta.url), 'utf8');
const readCssVar = (css, name) => {
  const match = css.match(new RegExp(`--rdk-${name}\\s*:\\s*([^;]+);`));
  return match ? match[1].trim() : '';
};

/** A themed token is usually an alias of a ramp step; follow it so the document holds a value. */
const themedValue = (css, name) => {
  let value = readCssVar(css, name);
  for (let hop = 0; hop < 3 && value.startsWith('var('); hop += 1) {
    const inner = value.match(/^var\(--rdk-([a-z0-9-]+)\)$/);
    if (!inner) break;
    const next = readCssVar(css, inner[1]);
    if (!next || next === value) break;
    value = next;
  }
  return value;
};

const darkValue = (name) => themedValue(darkCss, name);

// ── colours ────────────────────────────────────────────────────────────────────────────────────────────
const COLORS = [
  ['canvas', 'color.bg.canvas'],
  ['surface', 'color.bg.surface'],
  ['surface-subtle', 'color.bg.subtle'],
  ['surface-sunken', 'color.bg.sunken'],
  ['surface-hover', 'color.bg.hover'],
  ['ink', 'color.fg.default'],
  ['ink-muted', 'color.fg.muted'],
  ['ink-subtle', 'color.fg.subtle'],
  ['hairline', 'color.border.subtle'],
  ['hairline-strong', 'color.border.strong'],
  ['accent', 'color.accent.9'],
  ['accent-ink', 'color.fg.accent'],
  ['on-accent', 'color.fg.on-accent'],
  ['danger', 'color.danger.9'],
  ['danger-ink', 'color.fg.danger'],
  ['success', 'color.success.9'],
  ['warning', 'color.warning.8'],
  ['focus-ring', 'color.focus.ring'],
  ['tooltip-surface', 'color.tooltip.bg'],
  ['tooltip-ink', 'color.tooltip.fg'],
  ['glass', 'color.glass'],
  ['glass-border', 'color.glass-border'],
  ['card-face', 'color.card.face'],
  ['card-ink', 'color.card.ink'],
];

/** The light value comes from the default variant, not from the grey `:root` fallback. */
const lightValue = (path) => themedValue(lightCss, path.replace(/\./g, '-')) || get(path);

const colorLines = COLORS.filter(([, path]) => lightValue(path)).map(
  ([name, path]) => `  ${name}: "${lightValue(path)}"`,
);

// ── typography ─────────────────────────────────────────────────────────────────────────────────────────
const ROLES = [
  'display-lg', 'display-md', 'display-sm',
  'headline-lg', 'headline-md', 'headline-sm',
  'title-lg', 'title-md', 'title-sm',
  'body-lg', 'body-md', 'body-sm',
  'label-lg', 'label-md', 'label-sm',
  'code', 'metric',
];

const typeBlock = (role) => {
  const size = get(`fontSize.${role}`);
  if (!size) return null;
  const family = get(`fontFamily.${role}`, get('fontFamily.sans'));
  const spacing = get(`letterSpacing.${role}`, '0');
  return [
    `  ${role}:`,
    `    fontFamily: ${family.split(',')[0].replace(/['"]/g, '')}`,
    `    fontSize: ${px(size)}`,
    `    fontWeight: ${weight(role)}`,
    `    lineHeight: ${lineHeightPx(role)}`,
    `    letterSpacing: ${spacing.replace(/em$/, 'em')}`,
  ].join('\n');
};

const typeLines = ROLES.map(typeBlock).filter(Boolean);

// ── radii and spacing ──────────────────────────────────────────────────────────────────────────────────
const RADII = ['none', 'sm', 'md', 'lg', 'xl', 'full', 'control', 'surface', 'pill'].filter((name) => get(`radius.${name}`));
const radiusLines = RADII.map((name) => `  ${name}: ${px(get(`radius.${name}`))}`);

const SPACES = ['100', '150', '200', '300', '400', '600', '800', '1200'];
const spaceLines = SPACES.filter((name) => get(`space.${name}`)).map((name) => {
  const key = { 100: 'xxs', 150: 'xs', 200: 'sm', 300: 'md', 400: 'lg', 600: 'xl', 800: 'xxl', 1200: 'section' }[name];
  return `  ${key}: ${px(get(`space.${name}`))}`;
});

// ── components ─────────────────────────────────────────────────────────────────────────────────────────
const height = (name) => px(get(`space.control-height${name ? `-${name}` : ''}`));

// Quoted: a token reference such as `{colors.ink}` is a flow mapping to YAML unless it is a string, and a
// document that cannot be parsed is not a document.
const quote = (value) => `"${String(value).replace(/"/g, '\\"')}"`;

const component = (name, fields) =>
  [`  ${name}:`, ...fields.map(([key, value]) => `    ${key}: ${quote(value)}`)].join('\n');

const components = [
  component('button-primary', [
    ['backgroundColor', '{colors.accent}'],
    ['textColor', '{colors.on-accent}'],
    ['typography', '{typography.label-lg}'],
    ['rounded', '{rounded.control}'],
    ['height', height('')],
    ['padding', '{spacing.md} {spacing.lg}'],
  ]),
  component('button-secondary', [
    ['backgroundColor', '{colors.surface}'],
    ['textColor', '{colors.ink}'],
    ['borderColor', '{colors.hairline-strong}'],
    ['typography', '{typography.label-lg}'],
    ['rounded', '{rounded.control}'],
    ['height', height('')],
  ]),
  component('button-quiet', [
    ['backgroundColor', 'transparent'],
    ['textColor', '{colors.ink-muted}'],
    ['typography', '{typography.label-lg}'],
    ['rounded', '{rounded.control}'],
    ['height', height('')],
  ]),
  component('button-danger', [
    ['backgroundColor', '{colors.danger}'],
    ['textColor', '{colors.on-accent}'],
    ['typography', '{typography.label-lg}'],
    ['rounded', '{rounded.control}'],
    ['height', height('')],
  ]),
  component('field', [
    ['backgroundColor', '{colors.surface}'],
    ['textColor', '{colors.ink}'],
    ['borderColor', '{colors.hairline-strong}'],
    ['placeholderColor', '{colors.ink-subtle}'],
    ['typography', '{typography.body-md}'],
    ['rounded', '{rounded.control}'],
    ['height', height('')],
    ['padding', '0 {spacing.md}'],
  ]),
  component('field-small', [
    ['backgroundColor', '{colors.surface}'],
    ['textColor', '{colors.ink}'],
    ['borderColor', '{colors.hairline-strong}'],
    ['typography', '{typography.body-md}'],
    ['rounded', '{rounded.control}'],
    ['height', height('sm')],
  ]),
  component('surface', [
    ['backgroundColor', '{colors.surface}'],
    ['borderColor', '{colors.hairline}'],
    ['rounded', '{rounded.lg}'],
    ['shadow', 'elevation.surface'],
  ]),
  component('overlay', [
    ['backgroundColor', '{colors.surface}'],
    ['borderColor', '{colors.hairline}'],
    ['rounded', '{rounded.lg}'],
    ['shadow', 'elevation.overlay'],
  ]),
  component('badge', [
    ['backgroundColor', '{colors.surface-subtle}'],
    ['textColor', '{colors.ink-muted}'],
    ['typography', '{typography.label-sm}'],
    ['rounded', '{rounded.full}'],
    ['padding', '2px {spacing.xs}'],
  ]),
  component('bubble', [
    ['backgroundColor', '{colors.surface-subtle}'],
    ['textColor', '{colors.ink}'],
    ['typography', '{typography.body-md}'],
    ['rounded', '{rounded.lg}'],
    ['padding', '{spacing.sm} {spacing.md}'],
  ]),
  component('tooltip', [
    ['backgroundColor', '{colors.tooltip-surface}'],
    ['textColor', '{colors.tooltip-ink}'],
    ['typography', '{typography.label-sm}'],
    ['rounded', '{rounded.sm}'],
    ['padding', '{spacing.xs} {spacing.sm}'],
  ]),
];

const darkRows = COLORS.map(([name, path]) => {
  const cssName = path.replace(/\./g, '-'); // `color.bg.canvas` → `color-bg-canvas`
  const value = darkValue(cssName);
  return value ? `| \`${name}\` | ${value} |` : null;
}).filter(Boolean);

const darkTable = [
  '| Token | Dark value |',
  '| --- | --- |',
  ...darkRows,
].join('\n');

// ── the document ──────────────────────────────────────────────────────────────────────────────────────
const MARKER = '<!-- REDRICK-AGENTS-GENERATED: refresh with `npx @patricktabar/redrick-agents init --force` -->';

const document = `${MARKER}
---
version: "DESIGN.md 1.0"
name: Redrick
description: >-
  A technical design system with a quiet canvas, one accent, and a five-tone semantic palette. Serif is for
  display and headlines, sans for body, controls and metrics, mono for identifiers and code. Controls are
  rectangular with a single control radius; pills are a deliberate mode, not the default. Density is a scale
  multiplier over space, so the same component fits a table and a settings page.

colors:
${colorLines.join('\n')}

typography:
${typeLines.join('\n')}

rounded:
${radiusLines.join('\n')}

spacing:
${spaceLines.join('\n')}

components:
${components.join('\n')}
---

# Redrick

This file is generated from the token set by \`@patricktabar/redrick-tokens\`. Do not edit it by hand: change a
token, rebuild, and this document follows.

The front matter is the contract. A component refers to a colour by name (\`{colors.ink}\`) so a consumer can
read the recipe without knowing the value, and a tool can resolve it against the palette above.

## How to read it

- **colors** — the semantic layer only: canvas, surface, ink, hairlines, the accent, the four states. The
  12-step ramps are internal and are not meant to be chosen from directly.
- **typography** — role names (\`title-md\`, \`body-sm\`, \`label-sm\`) carry family, size, weight, line height and
  letter spacing together. Do not mix a \`size\` from one role with the family of another.
- **rounded** — \`control\` is the radius of every input and button; \`lg\` is the surface radius; \`full\` is
  reserved for pills and avatars.
- **spacing** — the same ladder the components use, named by step rather than by pixel.
- **components** — the recipes a screen assembles from. Heights are control heights and already include the
  density multiplier at its default.

## Density

Space is multiplied by \`--rdk-scale-space\`: 0.875 (compact), 1 (comfortable), 1.125 (spacious). Type and
radii do not scale, because shrinking text to fit more rows trades density for readability.

## Colour mode

Every colour exists in light and dark. The front matter holds the **light** values, because that is the schema
getdesign reads; the dark scheme keeps the same names and changes the values, so a recipe written once works
in both. The emitted variants are in \`dist/themes/\`: thirteen families, two schemes, twenty-six files.

${darkTable}
`;

writeFileSync(new URL('./dist/DESIGN.md', import.meta.url), document);
writeFileSync(new URL('../../DESIGN.md', import.meta.url), document);
// The package that ships the two documents needs its own copy: a consumer never sees this repo.
writeFileSync(new URL('../redrick-agents/DESIGN.md', import.meta.url), document);
console.log(`[design-md] ${document.split('\n').length} lines`);
