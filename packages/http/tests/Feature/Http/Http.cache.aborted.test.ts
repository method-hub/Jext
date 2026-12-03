import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should fail a request whose signal has already aborted', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a fresh response is stored', async () => {
        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });
        const controller = new AbortController();

        await client.get(`${origin}/users/1`);
        controller.abort();

        const { data, error } = await client.get(`${origin}/users/1`).signal(controller.signal);

        expect(data).toBeNull();
        expect(error?.status).toBe(0);
        expect(error?.cause).toHaveProperty('name', 'AbortError');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
