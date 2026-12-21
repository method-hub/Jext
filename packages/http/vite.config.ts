import { resolve } from 'path';
import { transform } from 'esbuild';
import { defineConfig, type Plugin } from 'vite';
import dts from 'vite-plugin-dts';
import PrivateNames from './tooling/PrivateNames';

/** The plugins, each a subpath export: `@metapraxis/jext-http/sse` is `dist/plugins/sse.mjs`. */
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
  'all',
  'decoder',
];

/**
 * `vite build` writes the ES module, CommonJS and types for bundlers and Node: the core (`index`) and each plugin
 * (`plugins/<name>`) are entries, and the code they share goes into chunks, so `HttpError` is one class for all of
 * them. `fast-xml-parser`, the optional peer dependency of the xml plugin (http ADR 0012), is installed by the app,
 * not bundled. `vite build --mode umd` writes the UMD file for a `<script>` tag (unpkg, jsdelivr) from `umd.ts`: a
 * browser has nothing to install, so the core, every plugin and `fast-xml-parser` go inside.
 *
 * Every build shortens the names of private class members that no other property shares (`PrivateNames`, http ADR
 * 0013): esbuild renames them in each module by one map, so the chunks agree. `--mode size` is the build of the Size
 * and Build tests: the same code without the declaration files.
 */
/**
 * Renames the private members of `mangleCache` in every chunk with esbuild, by the same map for all of them.
 *
 * @param mangleCache - The map from `PrivateNames.map()`.
 * @returns The Vite plugin.
 */
const shorten = (mangleCache: Record<string, string>): Plugin => ({
  name: 'jext:private-names',
  async renderChunk(code) {
    const result = await transform(code, {
      mangleProps: PrivateNames.pattern(mangleCache),
      mangleCache,
    });

    return { code: result.code, map: null };
  },
});

export default defineConfig(({ mode }) => {
  const umd = mode === 'umd';
  const mangleCache = new PrivateNames(resolve(__dirname, 'tsconfig.json')).map();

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
    plugins: [
      shorten(mangleCache),
      ...(umd || mode === 'size'
        ? []
        : [
            dts({
              tsconfigPath: resolve(__dirname, 'tsconfig.json'),
              entryRoot: __dirname,
              outDirs: 'dist/types',
            }),
          ]),
    ],
    resolve: {
      alias: {
        '@Http': resolve(__dirname, 'src'),
      },
    },
  };
});
