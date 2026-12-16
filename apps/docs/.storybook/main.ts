import remarkGfm from 'remark-gfm';
import type { StorybookConfig } from 'storybook-react-rsbuild';

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.@(ts|tsx)'],
  addons: [
    {
      name: '@storybook/addon-docs',
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    '@storybook/addon-a11y',
  ],
  // review.html lives here: it renders a family in light and dark for approval.
  // `static/` is the brand material: the manager header (manager.ts) and the docs hero read from it,
  // so the same file a page uses is the one the chrome uses.
  staticDirs: ['../public', { from: '../static', to: '/' }],

  /**
   * The prose lives in `content/docs`, outside this package, and is imported as a string so that the same
   * file feeds the site and the MCP server. Webpack calls that asset/source; Vite would call it ?raw, and
   * Storybook builds with webpack.
   */
  // Storybook 10 builds with Rspack, so `webpackFinal` never runs here — the rule has to be declared on
  // the builder that is actually used, or the import silently resolves to nothing.
  rspackFinal: async (config) => {
    config.module?.rules?.push({ test: /\.md$/, type: 'asset/source' });
    return config;
  },
  framework: { name: 'storybook-react-rsbuild', options: {} },
};

export default config;
