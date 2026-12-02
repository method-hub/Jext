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
 * @summary Bundles one entry the way an app does for the browser.
 * @param entry The source of the entry module: what the app imports.
 * @returns The minified code.
 */
async function bundle(entry: string): Promise<string> {
    const result = await build({
        stdin: { contents: entry, resolveDir: root },
        bundle: true,
        minify: true,
        format: 'esm',
        platform: 'browser',
        write: false,
        logLevel: 'silent',
    });

    return result.outputFiles[0].text;
}

describe('Collection.plugins should stay out of the core bundle', () => {
    const sizes = new Map<string, number>();
    let dist: string;

    beforeAll(async () => {
        dist = await mkdtemp(path.join(tmpdir(), 'jext-collection-plugins-'));
        await publish(dist);
    }, 60_000);

    it('when an app imports collection without the plugins', async () => {
        const plugins = ['array-buffer', 'set', 'map'];
        const core = await bundle(`export { default } from '${dist}/index.mjs';`);
        const all = await bundle(
            [`export { default } from '${dist}/index.mjs';`]
                .concat(plugins.map((name, index) => `export * as p${index} from '${dist}/plugins/${name}.mjs';`))
                .join('\n')
        );

        sizes.set('core', gzipSync(core, { level: 9 }).length);
        sizes.set('core + array-buffer, set, map', gzipSync(all, { level: 9 }).length);

        expect(plugins.map((name) => core.includes(`"${name}"`))).toEqual([false, false, false]);
        expect(plugins.map((name) => all.includes(`"${name}"`))).toEqual([true, true, true]);
    });

    afterAll(async () => {
        await rm(dist, { recursive: true, force: true });
        console.table([...sizes].map(([name, bytes]) => ({ name, 'min + gzip, KB': +(bytes / 1024).toFixed(2) })));
    });
});
