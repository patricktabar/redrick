#!/usr/bin/env node
/**
 * tsc compiles the tree; this stamps `'use client'` on every module, because a chart renders and
 * therefore cannot run in a Server Component. See `tools/use-client.mjs`.
 */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addUseClient } from '../../tools/use-client.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const { patched } = addUseClient(join(here, 'dist'));
console.log(`redrick-react-charts: ${patched} client modules`);
