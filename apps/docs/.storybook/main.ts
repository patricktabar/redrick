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
  staticDirs: [
    '../public',
    { from: '../static', to: '/' },
    // The brand assets live at the repository root (`brand/`) and the site serves them through a symlink under its
    // static folder; Storybook mounts the same folder, and DocPage resolves the Brand page's images relatively
    // (`./brand/...`), so the build works both at `/` locally and at `/redrick/storybook/` on Pages.
    { from: '../../site/static/brand', to: '/brand' },
    // The MCP page's console-art image lives in the site's static folder (`/redrick/img/wordmark.png` there).
    { from: '../../site/static/img', to: '/img' },
  ],

  // The prose lives in `content/docs`, outside this package, and is imported as a string. Storybook 10 resolves
  // a `.md` import natively — no builder rule needed, and the one that lived here (`rspackFinal`) is not a real
  // option: TypeScript rejects it, and at runtime it was ignored. Removing it changed nothing on the page.
  framework: { name: 'storybook-react-rsbuild', options: {} },
};

export default config;
