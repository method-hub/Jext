import { resolve } from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

/** The plugins, each a subpath export: `@metapraxis/jext-http/sse` is `dist/plugins/sse.mjs`. */
const plugins = ['sse', 'progress', 'dedupe', 'xml', 'csv', 'ndjson', 'html', 'form', 'binary', 'all'];

/**
 * `vite build` writes the ES module, CommonJS and types for bundlers and Node: the core (`index`) and each plugin
 * (`plugins/<name>`) are entries, and the code they share goes into chunks, so `HttpError` is one class for all of
 * them. `fast-xml-parser`, the optional peer dependency of the xml plugin (http ADR 0012), is installed by the app,
 * not bundled. `vite build --mode umd` writes the UMD file for a `<script>` tag (unpkg, jsdelivr) from `umd.ts`: a
 * browser has nothing to install, so the core, every plugin and `fast-xml-parser` go inside.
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
        name: 'JextHttp',
        formats: umd ? ['umd'] : ['es', 'cjs'],
        fileName: (format, name) => (umd ? 'index.umd.js' : `${name}.${format === 'es' ? 'mjs' : 'cjs'}`),
      },
      // The UMD build runs after the main one and must keep its files
      emptyOutDir: !umd,
      minify: 'terser',
      terserOptions: {
        mangle: {
          keep_classnames: true,
          keep_fnames: true,
        },
      },
      rollupOptions: {
        external: umd ? [] : ['fast-xml-parser'],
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
      alias: {
        '@Http': resolve(__dirname, 'src'),
      },
    },
  };
});
