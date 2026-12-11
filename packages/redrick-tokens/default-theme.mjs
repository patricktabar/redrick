/**
 * The default theme is the default: `:root` carries redrick-light, so a consumer who imports
 * tokens.css and nothing else gets the system's own colours rather than the primitive grey ramp.
 *
 * It is copied from the emitted variant rather than re-declared, so the fallback and the theme can
 * never disagree about what the default is.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SELECTOR = '[data-rdk-theme="redrick-light"] {';

export function writeDefaultTheme(tokensUrl, themeUrl) {
  const themeCss = readFileSync(themeUrl, 'utf8');
  const start = themeCss.indexOf(SELECTOR);
  if (start === -1) throw new Error('the default variant has no declaration block');
  const bodyStart = start + SELECTOR.length;
  const bodyEnd = themeCss.lastIndexOf('\n}');
  if (bodyEnd < bodyStart) throw new Error('the default variant block is malformed');
  const declarations = themeCss.slice(bodyStart, bodyEnd).trimEnd();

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
      `:root {${declarations}`,
      '}',
      '}',
      '',
    ].join('\n'),
  );
}
