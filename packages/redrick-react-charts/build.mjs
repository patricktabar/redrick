#!/usr/bin/env node
/**
 * tsc compiles the tree; this stamps `'use client'` on every module, because a chart renders and
 * therefore cannot run in a Server Component. See `tools/use-client.mjs`.
 */
import { copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addUseClient } from '../../tools/use-client.mjs';

const here = dirname(fileURLToPath(import.meta.url));
// The stylesheet is shipped like every other package's: built into dist, not read from src.
copyFileSync(join(here, 'src', 'charts.css'), join(here, 'dist', 'charts.css'));

const { patched } = addUseClient(join(here, 'dist'));
console.log(`redrick-react-charts: ${patched} client modules`);
