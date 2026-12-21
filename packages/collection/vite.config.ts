import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

/**
 * `vite build` writes the ES module, CommonJS and types; `vite build --mode umd` writes the UMD file for a
 * `<script>` tag (unpkg, jsdelivr). The package has no dependencies, so both builds bundle the same code.
 */
export default defineConfig(({ mode }) => {
  const umd = mode === 'umd';
  // The Size tests build the same code without declaration files
  const size = mode === 'size';
  const entry = resolve(__dirname, 'index.ts');
  const extensions = resolve(__dirname, 'src/Array/extensions');
  const modules = Object.fromEntries(
    readdirSync(extensions)
      .filter((file) => file.endsWith('.ts') && file !== 'index.ts')
      .map((file) => [`array/extensions/${file.slice(0, -3)}`, resolve(extensions, file)])
  );

  // The plugins, each a subpath export: `@metapraxis/jext-collection/array-buffer` is `dist/plugins/array-buffer.mjs`
  const plugins = Object.fromEntries(
    ['array-buffer', 'set', 'map'].map((name) => [`plugins/${name}`, resolve(__dirname, `plugins/${name}.ts`)])
  );

  return {
    build: {
      lib: {
        entry: umd
          ? entry
          : {
              index: entry,
              'array/index': resolve(__dirname, 'src/Array/index.ts'),
              ...modules,
              ...plugins,
            },
        name: 'JextCollection',
        formats: umd ? ['umd'] : ['es', 'cjs'],
        fileName: (format, name) =>
          format === 'es' ? `${name}.mjs` : format === 'cjs' ? `${name}.cjs` : 'index.umd.js',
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
    },
    plugins:
      umd || size
        ? []
        : [
            dts({
              tsconfigPath: resolve(__dirname, 'tsconfig.json'),
              entryRoot: __dirname,
              outDirs: 'dist/types',
            }),
            {
              name: 'collection-entry-declarations',
              closeBundle() {
                const types = resolve(__dirname, 'dist/types');
                const arrayTypes = resolve(types, 'src/Array');
                mkdirSync(arrayTypes, { recursive: true });
                const declaration = "declare const collection: typeof import('./index.js').default;\n";
                writeFileSync(resolve(types, 'index.d.mts'), declaration + 'export default collection;\n');
                writeFileSync(resolve(types, 'index.d.cts'), declaration + 'export = collection;\n');
                writeFileSync(
                  resolve(arrayTypes, 'index.d.mts'),
                  "export { ArrayExtensions, ArrayExtensions as default } from './index.js';\n"
                );
              },
            },
          ],
    resolve: {
      alias: {
        '@Collection': resolve(__dirname, 'src'),
      },
    },
  };
});
