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
  favicon: 'img/octopus.png',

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
    image: 'img/octopus.png',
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
        // A menu, not a jump to one family. A single link would need a landing page, and a landing page added today
        // lives only under `/docs/next` until the next release snapshots it — the menu would be broken on `/docs`,
        // which is the path a reader actually lands on. These five routes exist in every published version.
        {
          type: 'dropdown' as const,
          label: 'Charts',
          position: 'left' as const,
          items: [
            { to: '/docs/components/line-chart', label: 'LineChart' },
            { to: '/docs/components/bar-chart', label: 'BarChart' },
            { to: '/docs/components/area-chart', label: 'AreaChart' },
            { to: '/docs/components/scatter-chart', label: 'ScatterChart' },
            { to: '/docs/components/chart-parts', label: 'Chart parts' },
          ],
        },
        { to: '/docs/mcp', label: 'MCP', position: 'left' },
        // Only when there is something to choose. Docusaurus renders a dropdown even with no archived version —
        // it shows a single entry called `Next` — so the item is added conditionally rather than left to the theme.
        ...(publishedVersions.length
          ? [{type: 'docsVersionDropdown' as const, position: 'left' as const, dropdownActiveClassDisabled: true}]
          : []),
        { to: '/studio', label: 'Studio', position: 'left' },
        // The workshop is hosted beside the docs (see prepare.mjs), so the manager is reachable when not on the box
        // that builds it. The URL is absolute because Docusaurus validates `href` against its own routes: a
        // same-origin path to a static tree it does not own reads as a broken link, and it is not one.
        {
          href: 'https://patricktabar.github.io/redrick/storybook/',
          label: 'Storybook',
          position: 'left',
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
