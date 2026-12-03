import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';

describe('http should give the first caller the real response of the server', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            if (request.url === '/start') {
                response.writeHead(302, { Location: '/final' }).end();

                return;
            }

            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":1}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the response is stored after a redirect', async () => {
        const client = http.extend({ use: [cache], cache: { ttl: 60_000 } });

        const { data, response } = await client.get<{ id: number }>(`${origin}/start`);

        expect(data).toEqual({ id: 1 });
        expect(response?.url).toBe(`${origin}/final`);
        expect(response?.redirected).toBe(true);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
