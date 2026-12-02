import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should send shared settings from extend and decode the answer', () => {
    let server: Server;
    let origin: string;
    let received: { url?: string; authorization?: string } = {};

    beforeAll(async () => {
        server = createServer((request, response) => {
            received = { url: request.url, authorization: request.headers.authorization };
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":7}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a client is extended with a base URL and a token', async () => {
        const api = http.extend({ baseUrl: `${origin}/v2`, headers: { Authorization: 'Bearer t' } });

        const { data } = await api.get<{ id: number }>('/orders/7');

        expect(received).toEqual({ url: '/v2/orders/7', authorization: 'Bearer t' });
        expect(data).toEqual({ id: 7 });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
