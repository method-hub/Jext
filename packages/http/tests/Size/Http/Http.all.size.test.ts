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
};

/** The plugins and `decoder()`, each measured together with the core. */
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
];

/** The budget of the core with every plugin, min + gzip (HTTP-NFR-01, ADR 0030). */
const BUDGET = 12_288;

/** The budget of what one plugin adds to the core, min + gzip (HTTP-NFR-01). */
const PLUGIN_BUDGET = 2048;

describe('Http.all should stay within its budgets of 12 KB and 2 KB a plugin, minified and gzipped', () => {
    const sizes = new Map<string, number>();
    let dist: string;

    // The built package; fast-xml-parser is an optional peer dependency of the xml plugin, not the code of http: it
    // is left out
    beforeAll(async () => {
        dist = await mkdtemp(path.join(tmpdir(), 'jext-http-size-'));
        await publish(dist);
        const core = await measure(`export { http } from '${dist}/index.mjs';`);
        const all = `export { http } from '${dist}/index.mjs'; export { all } from '${dist}/plugins/all.mjs';`;

        sizes.set('http core', core);
        sizes.set('http + all', await measure(all, ['fast-xml-parser']));

        for (const name of plugins) {
            // The file is named in kebab case, its export in camel case: same-origin.mjs exports sameOrigin
            const exported = name
                .split('-')
                .map((part, index) => (index ? part[0].toUpperCase() + part.slice(1) : part))
                .join('');
            const entry = `export { http } from '${dist}/index.mjs'; export { ${exported} } from '${dist}/plugins/${name}.mjs';`;

            sizes.set(`+ ${name}`, (await measure(entry, ['fast-xml-parser'])) - core);
        }

        // The clients with the same features, for the table only (ADR 0018)
        for (const [name, entry] of Object.entries(competitors)) {
            sizes.set(name, await measure(entry));
        }
    }, 60_000);

    it('when every plugin is installed', () => {
        const all = sizes.get('http + all') as number;

        expect(all).toBeLessThanOrEqual(BUDGET);
    });

    it.each(plugins)('when the %s plugin is installed alone', (name) => {
        const added = sizes.get(`+ ${name}`) as number;

        expect(added).toBeLessThanOrEqual(PLUGIN_BUDGET);
    });

    afterAll(async () => {
        await rm(dist, { recursive: true, force: true });
        console.table([...sizes].map(([name, bytes]) => ({ name, 'min + gzip, KB': +(bytes / 1024).toFixed(2) })));
    });
});
