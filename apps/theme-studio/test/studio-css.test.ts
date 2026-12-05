import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
// Vitest runs from the app directory; `import.meta.url` is not a file URL under jsdom.
const stylesDir = join(process.cwd(), 'src');

/** Stylesheets the app loads that are allowed to define a `--rdk-*` custom property. */
const DEFINITIONS = ['@patricktabar/redrick-tokens/tokens.css', '@patricktabar/redrick-tokens/density.css'];

const readDefinitions = () =>
  new Set(
    DEFINITIONS.flatMap((id) =>
      [
        ...readFileSync(require.resolve(id as `${string}/${string}`), 'utf8').matchAll(
          /(--rdk-[a-z0-9-]+)\s*:/g,
        ),
      ].map((match) => match[1]!),
    ),
  );

const sources = readdirSync(stylesDir).filter((file) => file.endsWith('.css'));

describe('studio stylesheets', () => {
  /**
   * A custom property that does not exist is not a fallback: it makes the whole declaration invalid,
   * so `padding: var(--rdk-space-300) var(--rdk-space-350)` silently becomes `padding: 0`. The
   * inspector shipped with every group unpadded because of exactly that typo.
   */
  it('only uses custom properties the token package defines', () => {
    const defined = readDefinitions();
    const missing = new Set<string>();

    for (const file of sources) {
      const css = readFileSync(join(stylesDir, file), 'utf8');
      for (const match of css.matchAll(/var\((--rdk-[a-z0-9-]+)/g)) {
        if (!defined.has(match[1]!)) missing.add(`${file}: ${match[1]}`);
      }
    }

    expect([...missing]).toEqual([]);
  });

  it('finds the stylesheets it is meant to check', () => {
    expect(sources).toContain('studio.css');
  });
});
