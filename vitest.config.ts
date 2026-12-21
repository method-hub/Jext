import path from 'node:path';
import { defineConfig } from 'vitest/config';

/**
 * The aliases of the source, as tsconfig.json declares them, plus the package names that lessons and the aggregator
 * import (they point at the entry files, so no build is needed). vitest.browser.config.ts reuses them. A plugin of
 * http (`@metapraxis/jext-http/sse`) or of collection (`@metapraxis/jext-collection/array-buffer`) goes first: the
 * package name alone would also match it.
 */
export const alias = [
  {
    find: /^@metapraxis\/jext-http\/(.+)$/,
    replacement: path.resolve(import.meta.dirname, 'packages/http/plugins') + '/$1.ts',
  },
  {
    find: /^@metapraxis\/jext-collection\/(.+)$/,
    replacement: path.resolve(import.meta.dirname, 'packages/collection/plugins') + '/$1.ts',
  },
  { find: '@Collection', replacement: path.resolve(import.meta.dirname, 'packages/collection/src') },
  { find: '@Http', replacement: path.resolve(import.meta.dirname, 'packages/http/src') },
  { find: '@metapraxis/jext-http', replacement: path.resolve(import.meta.dirname, 'packages/http/index.ts') },
  {
    find: '@metapraxis/jext-collection',
    replacement: path.resolve(import.meta.dirname, 'packages/collection/index.ts'),
  },
];

/**
 * Unit, integration, feature, performance, size and scenario tests, one Vitest project each: `vitest run --project unit`.
 * They run in plain Node. A file that needs the DOM or XHR starts with `// @vitest-environment jsdom-with-fetch`:
 * the alias below points that name at tests/support/jsdom-with-fetch.ts (jsdom with the Fetch API of Node).
 * Browser tests have their own config: vitest.browser.config.ts.
 */
export default defineConfig({
  resolve: {
    alias: [
      ...alias,
      {
        find: 'vitest-environment-jsdom-with-fetch',
        replacement: path.resolve(import.meta.dirname, 'tests/support/jsdom-with-fetch.ts'),
      },
    ],
  },
  test: {
    environment: 'node',
    projects: [
      { extends: true, test: { name: 'unit', include: ['packages/*/tests/Unit/**/*.test.ts'] } },
      { extends: true, test: { name: 'integration', include: ['packages/*/tests/Integration/**/*.test.ts'] } },
      {
        extends: true,
        test: { name: 'feature', include: ['tests/Feature/**/*.test.ts', 'packages/*/tests/Feature/**/*.test.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'performance',
          include: ['packages/*/tests/Performance/**/*.perf.test.ts'],
        },
      },
      { extends: true, test: { name: 'size', include: ['packages/*/tests/Size/**/*.size.test.ts'] } },
      {
        extends: true,
        test: {
          name: 'scenario',
          include: ['packages/*/tests/Scenario/**/*.test.ts'],
          exclude: ['packages/*/tests/Scenario/Browser/**'],
          testTimeout: 120_000,
          hookTimeout: 120_000,
        },
      },
    ],
  },
});
