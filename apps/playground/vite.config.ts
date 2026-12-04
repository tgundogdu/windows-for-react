import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const packageSource = path.resolve(import.meta.dirname, '../../packages/react-web-windows/src');

// `USE_PACKAGE_DIST=1 npm run build` tests the built package (dist) exactly as users get it.
const usePackageSource = process.env.USE_PACKAGE_DIST !== '1';

export default defineConfig({
  // GitHub Pages serves the site from a sub path (`/windows-for-react/`); the Pages workflow sets
  // `PLAYGROUND_BASE`. Local dev and normal builds stay at `/`.
  base: process.env.PLAYGROUND_BASE ?? '/',
  plugins: [react(), tailwindcss()],
  // Fixed port: the root `npm run dev` runs both demos side by side.
  server: { port: 5173, strictPort: true },
  resolve: {
    alias: [
      // The demo runs the package from source: instant HMR, no package rebuild while developing.
      ...(usePackageSource
        ? [
            { find: /^react-web-windows$/, replacement: path.join(packageSource, 'index.ts') },
            { find: /^react-web-windows\/styles\.css$/, replacement: path.join(packageSource, 'styles.css') },
            { find: /^react-web-windows\/locales\/(.+)$/, replacement: path.join(packageSource, 'locales/$1.ts') }
          ]
        : []),
      { find: '@', replacement: path.resolve(import.meta.dirname, './src') }
    ],
    // One React copy for the demo and the package.
    dedupe: ['react', 'react-dom']
  }
});
