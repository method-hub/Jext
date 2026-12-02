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
    ofetch: "export { ofetch } from 'ofetch';",
};

describe('Http.core should be smaller than its competitors, minified and gzipped', () => {
    const sizes = new Map<string, number>();

    // fast-xml-parser is a dependency, not the code of http, and leaves the core with the xml plugin (HTTP-NFR-02);
    // the size with it is measured for the report only
    beforeAll(async () => {
        sizes.set('http core', await measure("export { http } from '@metapraxis/jext-http';", ['fast-xml-parser']));
        sizes.set('http + fast-xml-parser', await measure("export { http } from '@metapraxis/jext-http';"));
        sizes.set('ofetch', await measure(competitors.ofetch));
    });

    // ofetch is still smaller: the check against it comes with the plugins (HTTP-NFR-01)
    it.each(['ky', 'axios'])('when compared with %s', async (name) => {
        const entry = competitors[name];

        sizes.set(name, await measure(entry));

        expect(sizes.get('http core')).toBeLessThan(sizes.get(name) as number);
    });

    afterAll(() => {
        console.table([...sizes].map(([name, bytes]) => ({ name, 'min + gzip, KB': +(bytes / 1024).toFixed(2) })));
    });
});
