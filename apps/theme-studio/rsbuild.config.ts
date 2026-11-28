import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  html: { title: 'Redrick theme studio', template: './index.html' },
  source: { entry: { index: './src/main.tsx' } },
});
