import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  html: { title: 'Redrick example — console' },
  source: { entry: { index: './src/main.tsx' } },
  output: { target: 'web' },
});
