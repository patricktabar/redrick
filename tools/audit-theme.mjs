/**
 * Prints the AA audit of a shipped family, pair by pair, in both schemes:
 *
 *   node tools/audit-theme.mjs graphite
 *
 * `auditTheme` is the same check the preset generator refuses to ship without; this is the readable
 * form, for a PR body or a review, of numbers that otherwise only exist as a pass/fail.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateTheme } from '../packages/redrick-themes/src/index.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(ROOT, 'packages/redrick-tokens/presets/manifest.json'), 'utf8'));
const id = process.argv[2];
const family = manifest.families.find((entry) => entry.id === id);
if (!family) {
  console.error(`unknown family: ${id ?? '(none)'} — one of ${manifest.families.map((f) => f.id).join(', ')}`);
  process.exit(1);
}

let failed = false;
for (const scheme of ['light', 'dark']) {
  const theme = generateTheme({
    id: family.id,
    name: family.name,
    scheme,
    palette: family.palette,
    ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
    ...(family.accentAlias === undefined ? {} : { accentAlias: family.accentAlias }),
  });
  failed ||= !theme.audit.ok;
  console.log(`\n${family.id} ${scheme} — ${theme.audit.ok ? 'PASS' : 'FAIL'}`);
  for (const pair of theme.audit.pairs) {
    console.log(
      `  ${pair.pass ? '✓' : '×'} ${pair.label.padEnd(34)} ${pair.ratio.toFixed(2)}:1  (needs ${pair.required})`,
    );
  }
  console.log(
    `  ink ${theme.tokens['color.fg.default']} · accent-9 ${theme.tokens['color.accent.9']} · canvas ${theme.tokens['color.bg.canvas']}`,
  );
}
process.exitCode = failed ? 1 : 0;
