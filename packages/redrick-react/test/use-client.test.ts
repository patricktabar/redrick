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

const isTabsNav = (path: string) => path.includes(join('components', 'tabs-nav'));

describe('server components', () => {
  /**
   * Every rendered module is a client component — React Aria owns focus, press and collection state —
   * so the build stamps the directive. Without it a Next App Router consumer gets "needs useState" on
   * their first import from our package. `registry` is exempt: it is data, and a server component may
   * read it. `tabs-nav` is exempt in the other direction: it is the server-safe navigation module.
   */
  it('marks every module apart from the registry and tabs-nav as a client module', () => {
    const modules = walk(dist).filter((path) => !path.endsWith('registry.js') && !isTabsNav(path));

    expect(modules.length).toBeGreaterThan(0);
    const missing = modules.filter((path) => !readFileSync(path, 'utf8').startsWith("'use client';"));
    expect(missing).toEqual([]);
  });

  /**
   * NavTabs must be importable from a Server Component without promoting the page. The built files carry
   * no client banner, no React hook imports and no React Aria dependency — only JSX runtime and CSS.
   */
  it('ships tabs-nav without a client banner, hooks or a React runtime import', () => {
    const files = walk(join(dist, 'components', 'tabs-nav'));
    expect(files.length).toBeGreaterThan(0);
    for (const path of files) {
      const code = readFileSync(path, 'utf8');
      expect(code, `${path} must not start with 'use client'`).not.toContain("'use client'");
      expect(code, `${path} must not import React hooks`).not.toMatch(
        /\buse(?:State|Effect|LayoutEffect|Ref|Memo|Callback|Context|Reducer|Id|SyncExternalStore)\b/,
      );
      expect(code, `${path} must not import react-aria`).not.toMatch(
        /from ['"](?:react-aria|react-aria-components)['"]/,
      );
      expect(code, `${path} must not import from react directly`).not.toMatch(/from ['"]react['"]/);
    }
  });
});
