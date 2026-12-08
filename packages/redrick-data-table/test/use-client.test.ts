import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const dist = join(process.cwd(), 'dist');

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path);
    return entry.name.endsWith('.js') ? [path] : [];
  });

describe('server components', () => {
  /**
   * Every rendered module is a client component — React Aria owns focus, press and collection state —
   * so the build stamps the directive. Without it a Next App Router consumer gets "needs useState" on
   * their first import from our package. `registry` is exempt: it is data, and a server component may
   * read it.
   */
  it("marks every module apart from the registry as a client module", () => {
    const modules = walk(dist).filter((path) => !path.endsWith('registry.js'));

    expect(modules.length).toBeGreaterThan(0);
    const missing = modules.filter((path) => !readFileSync(path, 'utf8').startsWith("'use client';"));
    expect(missing).toEqual([]);
  });
});
