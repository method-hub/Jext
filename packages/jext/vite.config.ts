import { resolve } from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

const packages = resolve(__dirname, '..');

/** The http plugins, each a subpath export: `@metapraxis/jext/csv` is `dist/plugins/csv.mjs`. */
const plugins = [
  'sse',
  'progress',
  'dedupe',
  'cache',
  'schema',
  'same-origin',
  'retry',
  'hooks',
  'auth',
  'queue',
  'paginate',
  'mock',
  'xml',
  'csv',
  'ndjson',
  'html',
  'form',
  'binary',
  'charset',
  'decoder',
  'all',
];

/**
 * `vite build` writes the ES module, CommonJS and types of the aggregator: `index.ts` and one entry per http plugin
 * (`plugins/<name>.ts`), each re-exporting a package that npm installs as its dependency, so the packages stay
 * external instead of being bundled twice. `vite build --mode umd` writes the UMD file for a `<script>` tag (unpkg,
 * jsdelivr) from `umd.ts`: a browser installs nothing, so the packages, every http plugin and their dependencies are
 * bundled from source into this one file, the global `Jext`.
 */
export default defineConfig(({ mode }) => {
  const umd = mode === 'umd';

  return {
    build: {
      lib: {
        entry: umd
          ? resolve(__dirname, 'umd.ts')
          : {
              index: resolve(__dirname, 'index.ts'),
              ...Object.fromEntries(
                plugins.map((name) => [`plugins/${name}`, resolve(__dirname, `plugins/${name}.ts`)])
              ),
            },
        name: 'Jext',
        formats: umd ? ['umd'] : ['es', 'cjs'],
        fileName: (format, name) => (umd ? 'index.umd.js' : `${name}.${format === 'es' ? 'mjs' : 'cjs'}`),
      },
      // The UMD build runs after the main one and must keep its files
      emptyOutDir: !umd,
      // The UMD file carries the whole library, so it is minified like the packages' own builds
      ...(umd && { minify: 'terser', terserOptions: { mangle: { keep_classnames: true, keep_fnames: true } } }),
      rollupOptions: {
        // The packages and their subpaths (`@metapraxis/jext-http/csv`) are dependencies, not part of this build
        external: umd ? [] : [/^@metapraxis\/jext-(http|collection)(\/.*)?$/],
      },
    },
    plugins: umd
      ? []
      : [
          dts({
            tsconfigPath: resolve(__dirname, 'tsconfig.json'),
            entryRoot: __dirname,
            outDirs: 'dist/types',
          }),
        ],
    resolve: {
      // A subpath of http goes first: the package name alone would also match it
      alias: umd
        ? [
            { find: /^@metapraxis\/jext-http\/(.+)$/, replacement: resolve(packages, 'http/plugins/$1.ts') },
            { find: '@metapraxis/jext-http', replacement: resolve(packages, 'http/index.ts') },
            { find: '@metapraxis/jext-collection', replacement: resolve(packages, 'collection/index.ts') },
            { find: '@Http', replacement: resolve(packages, 'http/src') },
            { find: '@Collection', replacement: resolve(packages, 'collection/src') },
          ]
        : undefined,
    },
  };
});
