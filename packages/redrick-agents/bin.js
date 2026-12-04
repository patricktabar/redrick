#!/usr/bin/env node
/**
 * `redrick-agents init` — put the two documents in a consumer's repo.
 *
 * It writes and it prints; it never edits a file it did not write. A file that already exists is reported
 * and skipped unless `--force`, because an AGENTS.md a team has customised is worth more than a fresh copy.
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DOCUMENTS = ['AGENTS.md', 'DESIGN.md'];
const MARKER = 'Generated from the Redrick registry';

const args = process.argv.slice(2);
const force = args.includes('--force');
const selfTest = args.includes('--self-test');
const target = args.find((arg) => !arg.startsWith('-')) ?? process.cwd();

if (selfTest) {
  for (const document of DOCUMENTS) {
    if (!existsSync(join(here, document))) {
      console.error(`missing ${document} next to bin.js`);
      process.exit(1);
    }
  }
  console.log('redrick-agents: both documents present');
  process.exit(0);
}

let written = 0;
for (const document of DOCUMENTS) {
  const destination = join(target, document);
  if (existsSync(destination) && !force) {
    const current = readFileSync(destination, 'utf8');
    const ours = current.includes(MARKER);
    console.log(`${document}: ${ours ? 'already generated — run with --force to refresh' : 'exists and is your own — left alone'}`);
    continue;
  }
  copyFileSync(join(here, document), destination);
  console.log(`${document}: written`);
  written += 1;
}

if (written) {
  writeFileSync(
    join(target, '.redrick-agents.json'),
    `${JSON.stringify({ generated: DOCUMENTS, at: new Date().toISOString() }, null, 2)}\n`,
  );
  console.log(`\n${written} document(s) written. Add them to version control, and refresh them when the design system moves.`);
}
