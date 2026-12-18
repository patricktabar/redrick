import OriginalMDXComponents from '@theme-original/MDXComponents';

import { Canvas } from '../components/Canvas';

/**
 * The only MDX component the prose is allowed to use by name.
 *
 * `content/docs` is shared with Storybook, so a page cannot import a component — the marker in the markdown is
 * rewritten into this element by `plugins/remark-canvas.mjs`, and this is what makes the name resolvable.
 */
export default {
  ...OriginalMDXComponents,
  Canvas,
};
