/**
 * The default theme is the default: `:root` carries redrick-light, so a consumer who imports
 * tokens.css and nothing else gets the system's own colours rather than the primitive grey ramp.
 *
 * It is copied from the emitted variant rather than re-declared, so the fallback and the theme can
 * never disagree about what the default is.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SELECTOR = '[data-rdk-theme="redrick-light"] {';

/**
 * The declarations of the block that opens at `start`, found by matching braces rather than by looking for
 * the last `}` in the file: the variant file is wrapped in `@layer rdk.theme.variant`, so the last `}` is
 * the layer's, and slicing to it swallowed the selector's own close — one `}` too many in the shipped file.
 */
function blockBody(css, start) {
  let depth = 1;
  for (let index = start; index < css.length; index += 1) {
    const char = css[index];
    if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return css.slice(start, index);
    }
  }
  throw new Error('the default variant block is not closed');
}

export function writeDefaultTheme(tokensUrl, themeUrl) {
  const themeCss = readFileSync(themeUrl, 'utf8');
  const start = themeCss.indexOf(SELECTOR);
  if (start === -1) throw new Error('the default variant has no declaration block');
  const bodyStart = start + SELECTOR.length;
  const declarations = blockBody(themeCss, bodyStart).trimEnd();

  const tokensCss = readFileSync(tokensUrl, 'utf8');
  writeFileSync(
    tokensUrl,
    [
      tokensCss.trimEnd(),
      '',
      '/**',
      ' * The default theme, written on :root. Importing tokens.css alone gives you redrick-light;',
      ' * `data-rdk-theme` chooses a different one, it is not what gets you the first.',
      ' *',
      ' * In its own layer, below the variants: unlayered, this block beat every `[data-rdk-theme]` rule',
      ' * (unlayered styles win over layered ones), so a consumer importing styles.css could never switch',
      ' * scheme.',
      ' */',
      '@layer rdk.theme.default {',
      ':root {',
      declarations,
      '}',
      '}',
      '',
    ].join('\n'),
  );
}
