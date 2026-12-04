import { copyFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'tsdown';

// One entry per built-in language pack: `react-web-windows/locales/<code>` (listed in package.json `exports`).
const localeEntries = Object.fromEntries(
  readdirSync('src/locales').map((file) => {
    const code = file.replace(/\.ts$/, '');
    return [`locales/${code}`, `src/locales/${file}`];
  })
);

export default defineConfig({
  entry: { index: 'src/index.ts', ...localeEntries },
  format: ['esm'],
  platform: 'neutral',
  // tsconfig.json only references the lib, node and test projects; types are built from the lib one.
  tsconfig: 'tsconfig.lib.json',
  target: 'es2022',
  dts: true,
  sourcemap: true,
  clean: true,
  outputOptions: {
    // The main entry uses hooks and context: mark it as a client module for React Server Components (Next.js).
    // Language packs are plain data and stay importable from server code.
    banner: (chunk) => (chunk.isEntry && chunk.name.startsWith('locales/') ? '' : "'use client';")
  },
  hooks: {
    // Plain CSS is shipped as is; consumers import `react-web-windows/styles.css` once.
    'build:done': () => copyFileSync('src/styles.css', 'dist/styles.css')
  }
});
