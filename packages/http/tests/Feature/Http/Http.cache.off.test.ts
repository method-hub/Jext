import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should ask the server', () => {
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

    it('when the request turns off the cache of the client with cache: false', async () => {
        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });

        await client.get(`${origin}/users`);

        const { data } = await client.get<{ visit: number }>(`${origin}/users`, { cache: false });

        expect(data).toEqual({ visit: 2 });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
