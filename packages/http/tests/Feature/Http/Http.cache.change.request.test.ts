import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should drop the stored response of a path a Request object changed', () => {
    let server: Server;
    let origin: string;
    let name = 'old';

    beforeAll(async () => {
        server = createServer((request, response) => {
            if (request.method === 'POST') {
                name = 'new';
            }

            response.writeHead(200, { 'Content-Type': 'application/json' }).end(`{"name":"${name}"}`);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the POST is sent as a Request', async () => {
        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });

        await client.get(`${origin}/users`);
        await client.send(new Request(`${origin}/users`, { method: 'POST' }));

        const { data } = await client.get<{ name: string }>(`${origin}/users`);

        expect(data).toEqual({ name: 'new' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
