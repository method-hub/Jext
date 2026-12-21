import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build } from 'vite';
import type * as Core from '@metapraxis/jext-http';
import type * as All from '@metapraxis/jext-http/all';

/** The package: its `vite.config.ts` builds what npm publishes. */
const root = path.resolve(import.meta.dirname, '../../..');

describe('Dist should decode, stream and share requests with the minified names of the build', () => {
    let server: Server;
    let origin: string;
    let dist: string;
    let requests = 0;

    beforeAll(async () => {
        dist = await mkdtemp(path.join(tmpdir(), 'jext-http-dist-'));
        await build({ root, configFile: path.join(root, 'vite.config.ts'), mode: 'size', logLevel: 'silent', build: { outDir: dist } });

        server = createServer((request, response) => {
            requests += 1;

            if (request.url === '/report.csv') {
                response.writeHead(200, { 'Content-Type': 'text/csv' }).end('id,name\n1,Alice');
            } else if (request.url === '/events') {
                response.writeHead(200, { 'Content-Type': 'text/event-stream' }).end('data: a\n\ndata: b\n\n');
            } else if (request.url === '/missing') {
                response.writeHead(404, { 'Content-Type': 'application/json' }).end('{"reason":"gone"}');
            } else {
                setTimeout(() => response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}'), 20);
            }
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    }, 60_000);

    it('when the client of the built files has every plugin installed', async () => {
        const { http } = (await import(path.join(dist, 'index.mjs'))) as typeof Core;
        const { all } = (await import(path.join(dist, 'plugins/all.mjs'))) as typeof All;
        const api = http.extend({ baseUrl: origin, headers: { 'X-App': 'jext' }, use: all });
        const events: string[] = [];

        const [rows, missing, shared] = await Promise.all([
            api.get<string[][]>('/report.csv'),
            api.get<unknown, { reason: string }>('/missing'),
            Promise.all([api.get<{ id: number }>('/users/1').dedupe(), api.get<{ id: number }>('/users/1').dedupe()]),
        ]);

        for await (const { data } of api.sse('/events')) {
            events.push(data);
        }

        expect(rows.data).toEqual([
            ['id', 'name'],
            ['1', 'Alice'],
        ]);
        expect(missing.error?.status).toBe(404);
        expect(missing.error?.data).toEqual({ reason: 'gone' });
        expect(shared.map(({ data }) => data)).toEqual([{ id: 1 }, { id: 1 }]);
        expect(events).toEqual(['a', 'b']);
        expect(requests).toBe(4);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
        await rm(dist, { recursive: true, force: true });
    });
});
