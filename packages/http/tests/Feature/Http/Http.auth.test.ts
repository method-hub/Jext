import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';

describe('http should renew the token once and repeat the request', () => {
    let server: Server;
    let origin: string;
    const received: Array<string | undefined> = [];

    beforeAll(async () => {
        server = createServer((request, response) => {
            received.push(request.headers.authorization);
            const fresh = request.headers.authorization === 'Bearer new';

            response
                .writeHead(fresh ? 200 : 401, { 'Content-Type': 'application/json' })
                .end(fresh ? '{"id":1}' : '{"error":"expired"}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the token has expired and refresh gets a new one', async () => {
        let token = 'old';
        const api = http.extend({
            use: [auth],
            baseUrl: origin,
            auth: { token: () => token, refresh: () => (token = 'new') },
        });

        const result = await api.get<{ id: number }>('/me');

        expect(result).toEqual({ data: { id: 1 }, error: null, response: expect.any(Response) as Response });
        expect(received).toEqual(['Bearer old', 'Bearer new']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
