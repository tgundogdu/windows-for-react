import { defineConfig } from 'vitest/config';

/**
 * Two projects, no real browser needed:
 * - unit: pure logic (manager, placement, search, snapshots) in Node.
 * - dom:  components and hooks in jsdom; `test/setup-dom.ts` fills in what jsdom lacks
 *         (ResizeObserver, Web Animations, layout rects).
 * - types: `*.test-d.ts` files are type-checked with `tsc` (not executed).
 */
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['test/unit/**/*.test.ts']
        }
      },
      {
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['test/dom/**/*.test.{ts,tsx}'],
          setupFiles: ['test/setup-dom.ts']
        }
      },
      {
        test: {
          name: 'types',
          include: [],
          typecheck: {
            enabled: true,
            only: true,
            include: ['test/types/**/*.test-d.ts'],
            tsconfig: 'test/tsconfig.json'
          }
        }
      }
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/index.ts', 'src/primitives/icons.tsx']
    }
  }
});
