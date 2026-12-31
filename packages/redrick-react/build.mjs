#!/usr/bin/env node
/**
 * Builds redrick-react: declarations and JS through tsc, stylesheets copied alongside them.
 *
 * tsc does not emit CSS, but every component imports its stylesheet relatively, so the compiled
 * output needs the same tree: `dist/components/<family>/<family>.css`. The exports map is generated
 * from the same directory scan, which is why adding a family never means hand-editing 100 lines.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addUseClient } from '../../tools/use-client.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pkgPath = join(here, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));

execFileSync('pnpm', ['exec', 'tsc', '-p', 'tsconfig.build.json'], { cwd: here, stdio: 'inherit' });

/**
 * Stamp the version into the compiled module. `src/devtools/version.ts` holds a placeholder so `tsc` can
 * resolve the import; the number shipped is the one in this manifest at build time, so a banner cannot report
 * the previous release after a bump, and nobody has to remember a second copy of it.
 */
writeFileSync(
  join(here, 'dist/devtools/version.js'),
  `export const REDRICK_VERSION = ${JSON.stringify(pkg.version)};\n`,
);

/** Copy every stylesheet — and the devtools' octopus crops — into the compiled tree, keeping the folder structure. */
function copyCss(dir) {
  for (const entry of readdirSync(join(here, 'src', dir), { withFileTypes: true })) {
    const relative = join(dir, entry.name);
    if (entry.isDirectory()) {
      copyCss(relative);
      continue;
    }
    if (!/\.(css|png|svg)$/.test(entry.name)) continue;
    const target = join(here, 'dist', relative);
    cpSync(join(here, 'src', relative), target);
  }
}
copyCss('.');

const banner = addUseClient(join(here, 'dist'));

const families = readdirSync(join(here, 'src/components'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

pkg.exports = {
  '.': { types: './dist/index.d.ts', import: './dist/index.js' },
  './registry': { types: './dist/registry.d.ts', import: './dist/registry.js' },
  './styles.css': './dist/styles.css',
  './icons': { types: './dist/lib/icons.d.ts', import: './dist/lib/icons.js' },
  /* The domain set is its own module on purpose: `icons` stays the 47 control glyphs, and a consumer that names a firm or a
   * price book can tree-shake twelve paths without the chrome. */
  './domain-icons': { types: './dist/lib/domain-icons.d.ts', import: './dist/lib/domain-icons.js' },
  './theme': { types: './dist/lib/theme.d.ts', import: './dist/lib/theme.js' },
  /* Not a component family, so it cannot come from the directory scan: the console watermark is a tool an app
   * imports on purpose, and it must not be pulled in by the barrel. */
  './devtools': { types: './dist/devtools/index.d.ts', import: './dist/devtools/index.js' },
  './devtools/styles.css': './dist/devtools/devtools.css',
};
for (const family of families) {
  pkg.exports[`./${family}`] = {
    types: `./dist/components/${family}/index.d.ts`,
    import: `./dist/components/${family}/index.js`,
  };
  pkg.exports[`./${family}/styles.css`] = `./dist/components/${family}/${family}.css`;
}

pkg.files = ['dist'];
pkg.main = './dist/index.js';
pkg.types = './dist/index.d.ts';

writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
console.log(
  `redrick-react: built ${families.length} families, ${Object.keys(pkg.exports).length} export entries, ${banner.patched} client modules`,
);
