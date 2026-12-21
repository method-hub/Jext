import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should return the stored body when the server answers 304', () => {
    let server: Server;
    let origin: string;
    const received: (string | undefined)[] = [];

    beforeAll(async () => {
        server = createServer((request, response) => {
            received.push(request.headers['if-none-match']);

            if (request.headers['if-none-match'] === '"v1"') {
                response.writeHead(304).end();

                return;
            }

            response.writeHead(200, { 'Content-Type': 'application/json', ETag: '"v1"' }).end('{"id":1}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the stored response has an ETag and ttl is 0', async () => {
        const client = http.extend({ use: [cache], cache: { ttl: 0 } });

        await client.get(`${origin}/users/1`);

        const { data, error } = await client.get<{ id: number }>(`${origin}/users/1`);

        expect(error).toBeNull();
        expect(data).toEqual({ id: 1 });
        expect(received).toEqual([void 0, '"v1"']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
