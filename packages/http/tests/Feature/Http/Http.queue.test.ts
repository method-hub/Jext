import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';

describe('http should keep no more requests in flight than the limit of the queue', () => {
    let server: Server;
    let origin: string;
    let active = 0;
    let most = 0;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            active += 1;
            most = Math.max(most, active);
            setTimeout(() => {
                active -= 1;
                response.writeHead(200, { 'Content-Type': 'application/json' }).end('"ok"');
            }, 20);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when six requests are sent at once with a limit of two', async () => {
        const api = http.extend({ use: [queue], baseUrl: origin, queue: { limit: 2 } });

        const results = await Promise.all([1, 2, 3, 4, 5, 6].map((id) => api.get<string>(`/users/${id}`)));

        expect(results.every(({ data }) => data === 'ok')).toBe(true);
        expect(most).toBe(2);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
