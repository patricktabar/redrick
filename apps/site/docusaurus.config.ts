import { readFileSync } from 'node:fs';
import type { Config } from '@docusaurus/types';
import type { Options as ClassicOptions } from '@docusaurus/preset-classic';

/**
 * The public surface: guide, references and the Studio, all from one build.
 *
 * - `baseUrl` is the project page path. A custom domain means changing this to '/' and adding a CNAME.
 * - The octopus is the illustration the Storybook theme already uses, copied in rather than redrawn, so the
 *   site and the workshop are the same object.
 */
/**
 * The versions `docs:version` has archived, newest first. Read at config time because the navbar item has to exist
 * or not exist — a control that appears with nothing behind it is worse than no control.
 */
const publishedVersions: string[] = JSON.parse(
  readFileSync(new URL('./versions.json', import.meta.url), 'utf8'),
);

const config: Config = {
  title: 'Redrick',
  tagline: 'The design system your agent can read',
  favicon: 'brand/mark/octopus-curl.png',

  url: 'https://patricktabar.github.io',
  baseUrl: '/redrick/',

  organizationName: 'patricktabar',
  projectName: 'redrick',
  // `true`, because GitHub Pages is a file server with no rewriting: `/docs/components/button` has to be a
  // directory with an `index.html`, or every clean URL 404s. The first deploy served `studio.html` and nothing
  // at `/studio`.
  trailingSlash: true,

  onBrokenLinks: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'warn' } },

  i18n: { defaultLocale: 'en', locales: ['en'] },

  presets: [
    [
      'classic',
      {
        docs: {
          // A generated copy of `content/docs` (see `scripts/prepare.mjs`): same prose, with the canvas markers
          // rewritten into `<Canvas />`. One source folder, three renderers — the copy exists because the marker has
          // to become an element before MDX compiles, and a post-processing step is a promise the next plugin version
          // can break.
          path: './.content/docs',
          routeBasePath: 'docs',
          sidebarPath: './sidebars.ts',
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      } satisfies ClassicOptions,
    ],
  ],

  themeConfig: {
    image: 'brand/redrick-brand-sheet.png',
    colorMode: {
      defaultMode: 'light',
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    navbar: {
      // The brand is a swizzled component (`src/theme/Navbar/Logo`) because the mark is painted through a mask in
      // the two brand colours, and an <img> cannot be painted. The title lives inside it, so it is not repeated here.
      items: [
        { to: '/docs', label: 'Docs', position: 'left' },
        { to: '/docs/components', label: 'Components', position: 'left' },
        // The section page, now that `/docs/charts` exists: the 0.20.1 snapshot carries it, and the broken-link check
        // that rejected this in #270 passes. The dropdown was the honest shape only while the page lived under
        // `/docs/next`.
        { to: '/docs/charts', label: 'Charts', position: 'left' },
        { to: '/docs/mcp', label: 'MCP', position: 'left' },
        // Only when there is something to choose. Docusaurus renders a dropdown even with no archived version —
        // it shows a single entry called `Next` — so the item is added conditionally rather than left to the theme.
        ...(publishedVersions.length
          ? [{type: 'docsVersionDropdown' as const, position: 'left' as const, dropdownActiveClassDisabled: true}]
          : []),
        // The right-hand cluster is where you leave the docs: Studio, the workshop and the repository. They were
        // mixed into the reading items on the left — Studio sat between the version dropdown and Storybook as if
        // it were another page of the guide. An item that opens an app or a repository belongs at the edge, with
        // the other doors.
        { to: '/studio', label: 'Studio', position: 'right', className: 'navbar__studio' },
        // The workshop is hosted beside the docs (see prepare.mjs), so the manager is reachable when not on the box
        // that builds it. The URL is absolute because Docusaurus validates `href` against its own routes: a
        // same-origin path to a static tree it does not own reads as a broken link, and it is not one.
        {
          href: 'https://patricktabar.github.io/redrick/storybook/',
          label: 'Storybook',
          position: 'right',
          target: '_blank',
        },
        {
          href: 'https://github.com/patricktabar/redrick',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'light',
      links: [
        {
          title: 'Surfaces',
          items: [
            { label: 'Docs', to: '/docs' },
            { label: 'Components', to: '/docs/components' },
            { label: 'Studio', to: '/studio' },
            { label: 'Storybook', href: 'https://patricktabar.github.io/redrick/storybook/' },
          ],
        },
        {
          title: 'For agents',
          items: [
            { label: 'MCP server', to: '/docs/mcp' },
            {
              /*
               * The badge is a link with an image, which the footer's item types cannot express: `html`
               * is the only slot that takes markup, and Docusaurus renders it as-is.
               */
              html: '<a class="footer__link-item" href="https://m8ven.ai/mcp/patricktabar/redrick?s=docs" rel="noopener"><img src="https://m8ven.ai/badge/mcp/patricktabar/redrick" alt="M8ven Score" height="20" width="245" loading="lazy"></a>',
            },
            { label: 'npm: redrick-mcp', href: 'https://www.npmjs.com/package/@patricktabar/redrick-mcp' },
            { label: 'npm: redrick-agents', href: 'https://www.npmjs.com/package/@patricktabar/redrick-agents' },
          ],
        },
        {
          title: 'Source',
          items: [
            { label: 'GitHub', href: 'https://github.com/patricktabar/redrick' },
            { label: 'npm', href: 'https://www.npmjs.com/org/patricktabar' },
          ],
        },
      ],
      copyright: `MIT · @patricktabar on npm`,
    },
  },
};

export default config;
