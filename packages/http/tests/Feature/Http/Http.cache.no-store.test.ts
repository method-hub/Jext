import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should not bring back a response the server told not to keep', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;
            const headers = {
                'Content-Type': 'application/json',
                ...(requests === 2 && { 'Cache-Control': 'no-store' }),
            };

            response.writeHead(200, headers).end(`{"visit":${requests}}`);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a refresh gets no-store and a later request keeps responses longer', async () => {
        const client = http.extend({ use: [cache] });

        await client.get(`${origin}/me`).cache({ ttl: 0 });
        await client.get(`${origin}/me`).cache({ ttl: 0 });

        const { data } = await client.get<{ visit: number }>(`${origin}/me`).cache({ ttl: 60_000 });

        expect(data).toEqual({ visit: 3 });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
