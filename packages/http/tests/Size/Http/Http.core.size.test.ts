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
 * @param external Packages left out of the bundle.
 * @returns The size in bytes after minification and gzip (level 9).
 */
async function measure(entry: string, external: string[] = []): Promise<number> {
    const result = await build({
        stdin: { contents: entry, resolveDir: root },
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
    let dist: string;

    // The built core, as npm publishes it, against the published competitors: the core reads JSON and text, the
    // other formats, streams, progress and dedupe are plugins (HTTP-NFR-02)
    beforeAll(async () => {
        dist = await mkdtemp(path.join(tmpdir(), 'jext-http-size-'));
        await publish(dist);
        sizes.set('http core', await measure(`export { http } from '${dist}/index.mjs';`));
    }, 60_000);

    it.each(['ky', 'axios', 'ofetch'])('when compared with %s', async (name) => {
        const entry = competitors[name];

        sizes.set(name, await measure(entry));

        expect(sizes.get('http core')).toBeLessThan(sizes.get(name) as number);
    });

    afterAll(async () => {
        await rm(dist, { recursive: true, force: true });
        console.table([...sizes].map(([name, bytes]) => ({ name, 'min + gzip, KB': +(bytes / 1024).toFixed(2) })));
    });
});
