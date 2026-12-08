import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { addUseClient } from '../../tools/use-client.mjs';

/**
 * tsc emits JS and declarations but not CSS, and the component imports its stylesheet relatively.
 * Copy the stylesheets into the compiled tree so `import './data-table.css'` resolves in dist too.
 */
mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
let copied = 0;
for (const file of readdirSync(new URL('./src/', import.meta.url))) {
  if (!file.endsWith('.css')) continue;
  copyFileSync(new URL(`./src/${file}`, import.meta.url), new URL(`./dist/${file}`, import.meta.url));
  copied += 1;
}
console.log(`[data-table] copied ${copied} stylesheet(s)`);

const banner = addUseClient(fileURLToPath(new URL('./dist/', import.meta.url)));
console.log(`redrick-data-table: ${banner.patched} client modules`);
