#!/usr/bin/env node
/**
 * Writes one stylesheet per theme family: both schemes in one file, keyed on the scheme attribute.
 *
 * Why a script and not part of a package build: the pair is generated from the presets, and the two packages
 * that own the halves — `redrick-tokens` (the presets) and `redrick-themes` (the emitter) — must not import
 * each other. `redrick-tokens` importing the generator made a cycle, and in CI turbo ran `tokens#build`
 * before `themes#build`, so the whole gate fell over with ERR_MODULE_NOT_FOUND. This runs after both builds,
 * where the order is explicit.
 *
 *   node tools/theme-pairs.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { emitThemePair } from '../packages/redrick-themes/src/index.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const presetsDir = join(ROOT, 'packages/redrick-tokens/presets');
const outDir = join(ROOT, 'packages/redrick-tokens/dist/themes');

const manifest = JSON.parse(readFileSync(join(presetsDir, 'manifest.json'), 'utf8'));
let written = 0;

for (const family of manifest.families) {
  const light = manifest.variants.find((variant) => variant.id === family.defaults.light);
  const dark = manifest.variants.find((variant) => variant.id === family.defaults.dark);
  if (!light || !dark) {
    console.error(`✗ ${family.id}: the manifest has no light/dark pair`);
    process.exit(1);
  }

  const facets = (variant) => ({
    id: family.id,
    name: family.name,
    scheme: variant.scheme,
    palette: family.palette,
    ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
    ...(family.accentAlias === undefined ? {} : { accentAlias: family.accentAlias }),
  });

  const { css } = emitThemePair({ id: family.id, name: family.name, light: facets(light), dark: facets(dark) });

  // The script is the gate for its own output: a pair without both selectors is a file nobody can switch on.
  const lightSelector = `[data-rdk-theme="${family.id}"] {`;
  const darkSelector = `[data-rdk-theme="${family.id}"][data-rdk-scheme="dark"] {`;
  if (!css.includes(lightSelector) || !css.includes(darkSelector)) {
    console.error(`✗ ${family.id}: the pair is missing one of its selectors`);
    process.exit(1);
  }

  writeFileSync(join(outDir, `${family.id}.css`), css);
  written += 1;
}

console.log(`[pairs] ${written} theme pairs in packages/redrick-tokens/dist/themes`);
