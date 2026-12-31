import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { handlers } from '../src/tools.ts';
import { listFamilies } from '../src/data.ts';

/**
 * The catalogue must know every family the pinned `@patricktabar/redrick-react` ships.
 *
 * `list_families` reads the registry, and the registry is a hand-kept table — so the two can drift.
 * A grep of `redrick-mcp/dist` cannot catch that: the server imports the registry instead of inlining
 * it, so the bundle contains no family names at all. That is how `schedule` shipped in 0.23.0 with a
 * row that carried no variables and no test file: present under its own name, empty to an agent.
 *
 * This test reads the shipped package's own `dist/components/` directory — the surface a consumer
 * imports — and names every family the catalogue lacks (and every row it advertises that no longer ships).
 */

/**
 * Families present in `redrick-react` that are deliberately not in the catalogue.
 * Empty: every family the package ships is consumer-facing. A private family goes here with the
 * reason it is private, not with a regex that hides the next gap.
 */
const INTENTIONALLY_ABSENT = new Set<string>([]);

/**
 * The `redrick-react` package the server actually resolves — the workspace package in a checkout,
 * the installed copy under `node_modules` in a tarball. Walked rather than `require.resolve`d
 * because the exports map has no `require` condition, so CJS resolution of `./registry` fails
 * even though the ESM import `src/data.ts` performs succeeds.
 */
function resolvedPackageRoot(): string {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (;;) {
    const candidate = join(dir, 'node_modules', '@patricktabar', 'redrick-react');
    if (existsSync(candidate)) return realpathSync(candidate);
    const parent = dirname(dir);
    if (parent === dir) throw new Error('@patricktabar/redrick-react is not installed next to redrick-mcp');
    dir = parent;
  }
}

/** Every family the installed package ships: one directory per family under `dist/components/`. */
function shippedFamilies(): string[] {
  const components = join(resolvedPackageRoot(), 'dist', 'components');
  if (!existsSync(components)) {
    throw new Error(
      `no ${components} — build @patricktabar/redrick-react first (turbo builds it before this test's own build)`,
    );
  }
  const families = readdirSync(components, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  // The devtools subpath is a family with its own entry point, not a components/ folder.
  if (existsSync(join(resolvedPackageRoot(), 'dist', 'devtools', 'index.js'))) {
    families.push('devtools');
    families.sort();
  }
  return families;
}

describe('family catalogue', () => {
  it('catalogues every family the pinned redrick-react ships', () => {
    const catalogued = new Set(listFamilies().map((family) => family.id));
    const missing = shippedFamilies().filter((id) => !catalogued.has(id) && !INTENTIONALLY_ABSENT.has(id));
    expect(
      missing,
      `list_families does not know ${missing.length} shipped famil${missing.length === 1 ? 'y' : 'ies'}: ` +
        `${missing.join(', ')} — add the row to packages/redrick-react/src/registry.ts`,
    ).toEqual([]);
  });

  it('does not catalogue a family the package no longer ships', () => {
    const shipped = new Set(shippedFamilies());
    const stale = listFamilies()
      .map((family) => family.id)
      .filter((id) => !shipped.has(id));
    expect(
      stale,
      `the catalogue advertises ${stale.length} famil${stale.length === 1 ? 'y' : 'ies'} no longer in dist/components: ` +
        `${stale.join(', ')} — list_families would hand an agent an import that does not resolve`,
    ).toEqual([]);
  });

  it('exports every catalogued family from the package entry points', () => {
    const exports = (
      JSON.parse(readFileSync(join(resolvedPackageRoot(), 'package.json'), 'utf8')) as {
        exports: Record<string, unknown>;
      }
    ).exports;
    const unexported = listFamilies()
      .map((family) => family.id)
      .filter((id) => !exports[`./${id}`] || !exports[`./${id}/styles.css`]);
    expect(unexported, `catalogued but not exported: ${unexported.join(', ')}`).toEqual([]);
  });

  it('answers list_families with schedule and its documented variables', () => {
    const listed = JSON.parse(handlers.list_families().content[0]!.text) as {
      families: { id: string; status: string }[];
    };
    // The regression this guards: a shipped family answering "no such family".
    expect(listed.families.map((family) => family.id)).toContain('schedule');

    const family = JSON.parse(handlers.get_family({ id: 'schedule' }).content[0]!.text) as {
      name: string;
      status: string;
      parts: string[];
      variables: string[];
      docsPage: boolean;
    };
    expect(family.name).toBe('Schedule');
    expect(family.parts).toContain('WeekGrid');
    // Documented in `content/docs/components/schedule.md` and read by the family's stylesheet.
    expect(family.variables).toContain('--rdk-schedule-hour-height');
    expect(family.variables.length).toBeGreaterThan(3);
    expect(family.status).toBe('tested');
    expect(family.docsPage).toBe(true);
  });

  it('reports page as built with no documented variables', () => {
    const family = JSON.parse(handlers.get_family({ id: 'page' }).content[0]!.text) as {
      status: string;
      parts: string[];
      variables: string[];
    };
    expect(family.parts).toEqual(['Root', 'Header', 'Content']);
    expect(family.variables).toEqual([]);
    expect(family.status).toBe('built');
  });
});
