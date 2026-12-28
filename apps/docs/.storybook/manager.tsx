// The manager compiles JSX with the classic runtime, so React has to be in scope — without this the
// toolbar crashes the whole chrome with `React is not defined`, and the error surfaces as 'Something
// went wrong' with no mention of the addon.
import React from 'react';
import { addons, types } from 'storybook/manager-api';
import { create } from 'storybook/theming';
// The number, as data. Importing the package here would pull its React entry into the manager bundle,
// which has no app around it — the chrome crashed the first time this was tried.
import redrickPackage from '../../../packages/redrick-react/package.json';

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
  // The mark from `brand/` — the same file the Brand page shows — served by the staticDirs mapping in main.ts.
  brandImage: './brand/mark/octopus.png',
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

/**
 * The version, in the toolbar.
 *
 * It reads `redrickPackage.version` — the constant the package build stamps into `dist/devtools/version.js` from
 * its own `package.json`. The banner uses the same one, so the number in the chrome cannot drift from the
 * number the console prints.
 */
function VersionBadge() {
  return (
    <span
      title={`@patricktabar/redrick-react ${redrickPackage.version}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 11,
        lineHeight: 1,
        letterSpacing: '0.02em',
        color: '#b3232d',
        padding: '5px 8px',
        borderRadius: 6,
        background: 'rgba(179, 35, 45, 0.07)',
        userSelect: 'text',
        whiteSpace: 'nowrap',
      }}
    >
      v{redrickPackage.version}
    </span>
  );
}

addons.add('redrick/version', {
  type: types.TOOL,
  title: 'Redrick version',
  match: ({ viewMode }) => viewMode === 'story' || viewMode === 'docs',
  render: () => <VersionBadge />,
});
