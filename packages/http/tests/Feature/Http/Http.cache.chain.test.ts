import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should answer a GET request from memory with .cache()', () => {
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

    it('when one request asks to keep its response for a minute', async () => {
        const client = http.extend({ use: [cache] });
        const first = await client.get<{ visit: number }>(`${origin}/users`).cache({ ttl: 60_000 });

        const second = await client.get<{ visit: number }>(`${origin}/users`).cache({ ttl: 60_000 });

        expect(first.data).toEqual({ visit: 1 });
        expect(second).toEqual({ data: { visit: 1 }, error: null, response: expect.any(Response) as Response });
        expect(second.response?.status).toBe(200);
        expect(requests).toBe(1);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
