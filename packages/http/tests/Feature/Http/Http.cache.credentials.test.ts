import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should not answer from memory with a response of other credentials', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            requests += 1;
            response.writeHead(200, { 'Content-Type': 'application/json' }).end(`{"visit":${requests}}`);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a request without cookies follows a stored one with cookies', async () => {
        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });

        await client.get(`${origin}/me`).init({ credentials: 'include' });

        const { data } = await client.get<{ visit: number }>(`${origin}/me`).init({ credentials: 'omit' });

        expect(data).toEqual({ visit: 2 });
        expect(requests).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
