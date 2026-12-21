import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { auth } from '@metapraxis/jext-http/auth';

describe('http should renew the token once for every request that got a 401 at the same time', () => {
    let server: Server;
    let origin: string;
    let requests = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            requests += 1;
            const fresh = request.headers.authorization === 'Bearer new';

            response
                .writeHead(fresh ? 200 : 401, { 'Content-Type': 'application/json' })
                .end(fresh ? '"ok"' : '"expired"');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when three requests are sent with an expired token', async () => {
        let token = 'old';
        let refreshes = 0;
        const api = http.extend({
            use: [auth],
            baseUrl: origin,
            auth: {
                token: () => token,
                refresh: async () => {
                    refreshes += 1;
                    await new Promise((resolve) => setTimeout(resolve, 20));
                    token = 'new';
                },
            },
        });

        const results = await Promise.all([api.get<string>('/a'), api.get<string>('/b'), api.get<string>('/c')]);

        expect(results.map(({ data }) => data)).toEqual(['ok', 'ok', 'ok']);
        expect(refreshes).toBe(1);
        expect(requests).toBe(6);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
