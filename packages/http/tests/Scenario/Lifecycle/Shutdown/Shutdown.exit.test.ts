/**
 * Scenario G1 · Shutdown · invariant: exit
 *
 * What happens: a CLI tool built on the package (`dist`) starts requests with every plugin that holds a timer: a
 * retry that waits 30 s, a rate limit, an SSE stream with reconnects, a timeout of 60 s. Then it aborts them all and
 * returns from its main function, without calling `process.exit()`.
 *
 * What must hold: the process exits on its own within 500 ms after the abort: nothing of jext keeps the event loop
 * alive (issue #98).
 *
 * Why: a CLI that hangs after its work is done, or a serverless function that is billed until its timeout, is the
 * visible form of a leaked timer.
 *
 * Covers: HTTP-REL-11, HTTP-NFR-05 · plugins: queue, retry, sse · issue #98
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build } from 'vite';

/** The package: its `vite.config.ts` builds what npm publishes. */
const root = path.resolve(import.meta.dirname, '../../../..');

describe('Shutdown should let the process exit on its own after the abort', () => {
    let dist: string;
    let tool: string;
    let server: Server;
    let url: string;

    beforeAll(async () => {
        dist = await mkdtemp(path.join(tmpdir(), 'jext-http-exit-'));
        await build({
            root,
            configFile: path.join(root, 'vite.config.ts'),
            logLevel: 'silent',
            build: { outDir: dist },
        });
        tool = path.join(dist, 'tool.mjs');
        await writeFile(
            tool,
            `import { http } from './index.mjs';
import { queue } from './plugins/queue.mjs';
import { retry } from './plugins/retry.mjs';
import { sse } from './plugins/sse.mjs';
const api = http.extend({ baseUrl: process.argv[2], use: [queue, retry, sse], queue: { rate: { count: 2, per: 10000 } } });
const controller = new AbortController();
const { signal } = controller;
const drain = async (stream) => { try { for await (const _ of stream); } catch {} };
const work = [
    api.get('/busy').retry(3).signal(signal),
    api.get('/hang').timeout(60000).signal(signal),
    api.get('/limited/1').signal(signal),
    api.get('/limited/2').signal(signal),
    api.get('/limited/3').signal(signal),
    drain(api.sse('/events').reconnect(5).signal(signal)),
];
await new Promise((resolve) => setTimeout(resolve, 300));
controller.abort();
await Promise.all(work);
process.stdout.write('aborted\\n');
`
        );

        server = createServer((request, response) => {
            const route = request.url ?? '';

            if (route === '/busy') {
                response.writeHead(503, { 'Retry-After': '30', Connection: 'close' }).end();
            } else if (route === '/events') {
                response.writeHead(200, { 'Content-Type': 'text/event-stream' }).write('retry: 50\ndata: hello\n\n');
            } else if (route.startsWith('/limited')) {
                response.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' }).end('{}');
            }
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a CLI aborts its requests and returns', async () => {
        const child = spawn(process.execPath, [tool, url], { stdio: ['ignore', 'pipe', 'inherit'] });
        let aborted = 0;

        child.stdout.on('data', () => (aborted = performance.now()));

        const code = await new Promise<number | null>((resolve) => {
            const kill = setTimeout(() => child.kill('SIGKILL'), 10_000);

            child.on('exit', (status) => {
                clearTimeout(kill);
                resolve(status);
            });
        });

        const lingered = Math.round(performance.now() - aborted);

        console.log(`Shutdown: the process exited ${lingered} ms after the abort, code ${code}`);
        expect(code).toBe(0);
        expect(lingered).toBeLessThan(500);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
        await rm(dist, { recursive: true, force: true });
    });
});
