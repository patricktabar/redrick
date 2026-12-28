import OriginalMDXComponents from '@theme-original/MDXComponents';

import { Canvas } from '../components/Canvas';
import { InstallCard } from '../components/InstallCard';

/**
 * The only MDX components the prose is allowed to use by name.
 *
 * `content/docs` is shared with Storybook, so a page cannot import a component — the marker in the markdown is
 * rewritten into this element by `scripts/prepare.mjs`, and this is what makes the name resolvable.
 */
export default {
  ...OriginalMDXComponents,
  Canvas,
  InstallCard,
};
