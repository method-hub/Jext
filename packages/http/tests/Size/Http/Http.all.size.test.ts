import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

/**
 * @summary Bundles one entry the way an app does for the browser and measures it.
 * @param entry The source of the entry module: what the app imports.
 * @param external Packages left out of the bundle.
 * @returns The size in bytes after minification and gzip (level 9).
 */
async function measure(entry: string, external: string[] = []): Promise<number> {
    const result = await build({
        stdin: { contents: entry, resolveDir: path.resolve(import.meta.dirname, '../../..'), loader: 'ts' },
        tsconfig: path.resolve(import.meta.dirname, '../../../../../tsconfig.json'),
        bundle: true,
        minify: true,
        format: 'esm',
        platform: 'browser',
        external,
        write: false,
        logLevel: 'silent',
    });

    return gzipSync(result.outputFiles[0].contents, { level: 9 }).length;
}

/** What an app imports from each library to send a request. */
const competitors: Record<string, string> = {
    ky: "export { default } from 'ky';",
    axios: "export { default } from 'axios';",
};

/** The plugins, each measured together with the core. */
const plugins = ['sse', 'progress', 'dedupe', 'xml', 'csv', 'ndjson', 'html', 'form', 'binary'];

describe('Http.all should be smaller than the clients with the same features, minified and gzipped', () => {
    const sizes = new Map<string, number>();

    // fast-xml-parser is an optional peer dependency of the xml plugin, not the code of http: it is left out
    beforeAll(async () => {
        const core = await measure("export { http } from '@metapraxis/jext-http';");
        const all = "export { http } from '@metapraxis/jext-http'; export { all } from '@metapraxis/jext-http/all';";

        sizes.set('http core', core);
        sizes.set('http + all', await measure(all, ['fast-xml-parser']));

        for (const name of plugins) {
            const entry = `export { http } from '@metapraxis/jext-http'; export { ${name} } from '@metapraxis/jext-http/${name}';`;
            sizes.set(`+ ${name}`, (await measure(entry, ['fast-xml-parser'])) - core);
        }
    });

    it.each(['ky', 'axios'])('when every plugin is installed and compared with %s', async (name) => {
        const entry = competitors[name];

        sizes.set(name, await measure(entry));

        expect(sizes.get('http + all')).toBeLessThan(sizes.get(name) as number);
    });

    afterAll(() => {
        console.table([...sizes].map(([name, bytes]) => ({ name, 'min + gzip, KB': +(bytes / 1024).toFixed(2) })));
    });
});
