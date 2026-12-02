import { copyFileSync } from 'node:fs';
import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  platform: 'neutral',
  // tsconfig.json only references the lib, node and test projects; types are built from the lib one.
  tsconfig: 'tsconfig.lib.json',
  target: 'es2022',
  dts: true,
  sourcemap: true,
  clean: true,
  // Every export uses hooks or context: mark the bundle as a client module for React Server Components (Next.js).
  outputOptions: {
    banner: "'use client';"
  },
  hooks: {
    // Plain CSS is shipped as is; consumers import `react-web-windows/styles.css` once.
    'build:done': () => copyFileSync('src/styles.css', 'dist/styles.css')
  }
});
