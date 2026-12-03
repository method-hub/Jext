import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should ask the server again after a request that changed the data', () => {
    let server: Server;
    let origin: string;
    const received: string[] = [];

    beforeAll(async () => {
        server = createServer((request, response) => {
            received.push(`${request.method} ${request.url}`);
            response.writeHead(200, { 'Content-Type': 'application/json' }).end(`{"count":${received.length}}`);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a POST to the same path succeeds', async () => {
        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });

        await client.get(`${origin}/users?page=1`);
        await client.post(`${origin}/users`).body({ name: 'Alice' });

        const { data } = await client.get<{ count: number }>(`${origin}/users?page=1`);

        expect(data).toEqual({ count: 3 });
        expect(received).toEqual(['GET /users?page=1', 'POST /users', 'GET /users?page=1']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
