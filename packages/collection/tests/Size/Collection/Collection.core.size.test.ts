import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { build as vite } from 'vite';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

/** The package: its `vite.config.ts` builds what npm publishes. */
const root = path.resolve(import.meta.dirname, '../../..');

/**
 * @summary Builds the package as it is published (`--mode size`: the same code, no declaration files).
 * @param outDir The folder to write into.
 */
async function publish(outDir: string): Promise<void> {
    await vite({
        root,
        configFile: path.join(root, 'vite.config.ts'),
        mode: 'size',
        logLevel: 'silent',
        build: { outDir },
    });
}

/**
 * @summary Bundles one entry the way an app does for the browser and measures it.
 * @param entry The source of the entry module: what the app imports.
 * @returns The size in bytes after minification and gzip (level 9).
 */
async function measure(entry: string): Promise<number> {
    const result = await build({
        stdin: { contents: entry, resolveDir: root },
        bundle: true,
        minify: true,
        format: 'esm',
        platform: 'browser',
        write: false,
        logLevel: 'silent',
    });

    return gzipSync(result.outputFiles[0].contents, { level: 9 }).length;
}

/** What an app imports from each library to get every method, as a wrapper of all types gives them. */
const competitors: Record<string, string> = {
    lodash: "export { default } from 'lodash';",
    'es-toolkit': "export * from 'es-toolkit';",
    remeda: "export * from 'remeda';",
    ramda: "export * from 'ramda';",
};

describe('Collection.core should be smaller than its competitors, minified and gzipped', () => {
    const sizes = new Map<string, number>();
    let dist: string;

    // The built core, as npm publishes it: every wrapper and method, without the plugins (COL-PLG-03)
    beforeAll(async () => {
        dist = await mkdtemp(path.join(tmpdir(), 'jext-collection-size-'));
        await publish(dist);
        sizes.set('collection core', await measure(`export { default } from '${dist}/index.mjs';`));
    }, 60_000);

    it.each(['lodash', 'es-toolkit', 'remeda', 'ramda'])('when compared with %s', async (name) => {
        const entry = competitors[name];

        sizes.set(name, await measure(entry));

        expect(sizes.get('collection core')).toBeLessThan(sizes.get(name) as number);
    });

    afterAll(async () => {
        await rm(dist, { recursive: true, force: true });
        console.table([...sizes].map(([name, bytes]) => ({ name, 'min + gzip, KB': +(bytes / 1024).toFixed(2) })));
    });
});
