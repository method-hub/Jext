import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';
import { dedupe } from '@metapraxis/jext-http/dedupe';

describe('http should share and keep responses with both plugins', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;
            setTimeout(() => response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}'), 20);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it.each([
        ['dedupe, then cache', [dedupe, cache]],
        ['cache, then dedupe', [cache, dedupe]],
    ] as const)('when the plugins are installed as %s', async (_name, use) => {
        const client = http.extend({ use, dedupe: true });

        requests = 0;
        await Promise.all([client.get(`${origin}/users/1`), client.get(`${origin}/users/1`)]);

        const { data } = await client.get<{ id: number }>(`${origin}/users/1`, { cache: { ttl: 60_000 } });

        expect(data).toEqual({ id: 1 });
        expect(requests).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
