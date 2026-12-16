import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Every `labels?.word` a component reads has to come from a prop a consumer can set.
 *
 * The defect this guards: `labels.empty` on the multiple ComboBox was declared on the internal context type and
 * read by the empty state, so passing it type-checked and changed nothing. A green suite shipped a dead option,
 * because the tests asserted the default that happened to be there.
 */

const componentsDir = join(__dirname, '../src/components');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sources(path);
    return path.endsWith('.tsx') ? [path] : [];
  });
}

/** The text of every `export interface SomethingProps { … }` block. */
function exportedPropsBlocks(source: string): string[] {
  const blocks: string[] = [];
  const re = /export interface \w*Props\b[^{]*\{/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(source))) {
    let depth = 0;
    const index = match.index + match[0].length - 1;
    for (let i = index; i < source.length; i += 1) {
      if (source[i] === '{') depth += 1;
      if (source[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          blocks.push(source.slice(index, i));
          break;
        }
      }
    }
  }
  return blocks;
}

describe('the labels contract', () => {
  const offenders = sources(componentsDir).flatMap((path) => {
    const source = readFileSync(path, 'utf8');
    const words = [...new Set([...source.matchAll(/labels\?\.(\w+)/g)].map((m) => m[1]))];
    if (words.length === 0) return [];

    const declared = exportedPropsBlocks(source).some((block) => /(^|\n)\s*labels\?:/.test(block));
    // Threaded: the identifier appears somewhere other than as a read or a type declaration.
    const threaded = /(^|[\s,{])labels\s*[,}]/m.test(
      source.replace(/labels\?\.\w+/g, '').replace(/labels\?\s*:/g, ''),
    );

    return declared && threaded ? [] : [`${path.split('/components/')[1]}: ${words.join(', ')}`];
  });

  it('reads labels only from a prop a consumer can pass', () => {
    expect(offenders).toEqual([]);
  });
});
