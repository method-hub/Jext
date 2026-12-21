/**
 * Scenario G2 · Restart · invariant: once
 *
 * What happens: a worker process uploads a file in 20 parts with PUT, one by one, through the built package (`dist`)
 * with retries on. Before each run it asks the server which parts it already has. The worker is killed with
 * `SIGKILL` in the middle of part 8 and started again, as a crashed container is.
 *
 * What must hold: in the end the server has all 20 parts, and each part was stored exactly once: neither the
 * retries nor the restart sent a finished part again.
 *
 * Why: duplicated parts mean a corrupt file or a double charge for storage; a crash in the middle of an upload is
 * normal life for a worker.
 *
 * Covers: HTTP-REL-02, HTTP-REL-03, HTTP-NFR-06 · plugins: retry
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build } from 'vite';

/** The package: its `vite.config.ts` builds what npm publishes. */
const root = path.resolve(import.meta.dirname, '../../../..');

describe('Restart should store every part once after the worker is killed', () => {
    const stored = new Map<number, number>();
    let dist: string;
    let worker: string;
    let server: Server;
    let url: string;
    let killAt: ((part: number) => void) | null = null;

    beforeAll(async () => {
        dist = await mkdtemp(path.join(tmpdir(), 'jext-http-restart-'));
        await build({
            root,
            configFile: path.join(root, 'vite.config.ts'),
            logLevel: 'silent',
            build: { outDir: dist },
        });
        worker = path.join(dist, 'worker.mjs');
        await writeFile(
            worker,
            `import { http } from './index.mjs';
import { retry } from './plugins/retry.mjs';
const api = http.extend({ baseUrl: process.argv[2], use: [retry], retry: { limit: 3, delay: 20 } });
const { data: done } = await api.get('/parts');
for (let part = 0; part < 20; part++) {
    if (done.includes(part)) continue;
    const { error } = await api.put('/parts/' + part).body(new Uint8Array(256 * 1024).fill(part));
    if (error) process.exit(2);
}
`
        );

        server = createServer((request, response) => {
            if (request.method === 'GET') {
                response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify([...stored.keys()]));

                return;
            }

            const part = Number(request.url?.split('/').pop());
            let length = 0;

            killAt?.(part);
            request.on('data', (chunk: Buffer) => (length += chunk.length));
            request.on('end', () => {
                // Every fifth part gets a 503 first: the worker retries it
                if (part % 5 === 0 && !stored.has(-part - 1)) {
                    stored.set(-part - 1, 0);
                    response.writeHead(503).end();

                    return;
                }

                stored.set(part, (stored.get(part) ?? 0) + (length === 256 * 1024 ? 1 : 0));
                response.writeHead(204).end();
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the worker is killed with SIGKILL in the middle of part 8', async () => {
        const run = (): ChildProcess => spawn(process.execPath, [worker, url], { stdio: 'inherit' });
        const exit = (child: ChildProcess): Promise<number | null> =>
            new Promise((resolve) => child.on('exit', resolve));
        const first = run();

        killAt = (part) => part === 8 && first.kill('SIGKILL');
        await exit(first);
        killAt = null;

        const code = await exit(run());

        const parts = [...stored].filter(([part]) => part >= 0);

        console.log(`Restart: ${parts.length} parts stored, second run exited with ${code}`);
        expect(code).toBe(0);
        expect(parts.map(([part]) => part).sort((a, b) => a - b)).toEqual(
            Array.from({ length: 20 }, (_, part) => part)
        );
        expect(new Set(parts.map(([, times]) => times))).toEqual(new Set([1]));
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
        await rm(dist, { recursive: true, force: true });
    });
});
