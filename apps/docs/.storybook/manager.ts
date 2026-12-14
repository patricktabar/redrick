import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

/**
 * The Storybook chrome, in the system's own colours.
 *
 * `create` only takes hex values, so these are the shipped tokens written out: `bg-canvas` of the
 * identity family (warm, not grey), `fg-default` for text, `accent-9` for anything selected. Keeping
 * them literal here is the price of theming the manager — it renders before any stylesheet loads, so a
 * `var(--rdk-…)` would be an unresolved string, not a colour.
 */
const redrick = create({
  base: 'light',
  brandTitle: 'Redrick',
  brandUrl: 'https://github.com/patricktabar/redrick',
  // The octopus, served from `apps/docs/static/` by the staticDirs mapping in main.ts.
  brandImage: './img/octopus.png',
  brandTarget: '_self',

  colorPrimary: '#b3232d',
  colorSecondary: '#b3232d',

  appBg: '#f6f2f0',
  appContentBg: '#fffdfc',
  appPreviewBg: '#fffdfc',
  appBorderColor: '#e8ddd8',
  appBorderRadius: 10,

  fontBase: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontCode: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',

  textColor: '#1c1715',
  textInverseColor: '#fffdfc',
  textMutedColor: '#6b5f59',

  barBg: '#faf6f4',
  barTextColor: '#5b4f4a',
  barHoverColor: '#b3232d',
  barSelectedColor: '#b3232d',

  inputBg: '#fffdfc',
  inputBorder: '#e2d5cf',
  inputTextColor: '#1c1715',
  inputBorderRadius: 8,
});

addons.setConfig({ theme: redrick });
