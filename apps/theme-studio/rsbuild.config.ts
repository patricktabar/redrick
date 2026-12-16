import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  /**
   * Where the studio expects its assets. Standalone it is `/`; mounted under the site it is the sub-path the
   * site serves it from. Without this the copied build keeps absolute `/static/...` references, every one of
   * them 404s under `/redrick/studio/`, and the page renders white with no error to read.
   */
  output: { assetPrefix: process.env.REDRICK_STUDIO_BASE ?? '/' },
  html: { title: 'Redrick theme studio', template: './index.html' },
  source: { entry: { index: './src/main.tsx' } },
});
