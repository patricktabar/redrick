import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';

/** Fonts are assets, not code: the build is a copy so `dist` is always the publishable artifact. */
mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
const files = readdirSync(new URL('./src/', import.meta.url));
for (const file of files) {
  copyFileSync(new URL(`./src/${file}`, import.meta.url), new URL(`./dist/${file}`, import.meta.url));
}
console.log(`[fonts] copied ${files.length} files (inter, source serif 4, jetbrains mono, spectral, literata, crimson pro + licences)`);
