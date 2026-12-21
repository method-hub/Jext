import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';
import { retry } from '@metapraxis/jext-http/retry';

describe('http should count every retry against the rate of the queue', () => {
    const arrivals: number[] = [];
    const refused = new Set<string>();
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        // The first attempt of each request gets a 429 that may be repeated at once; the second one gets through
        server = createServer((request, response) => {
            const first = !refused.has(request.url ?? '');

            arrivals.push(Date.now());

            if (first) {
                refused.add(request.url ?? '');
                response.writeHead(429, { 'Retry-After': '0' }).end();

                return;
            }

            response.writeHead(200, { 'Content-Type': 'application/json' }).end('"ok"');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when two requests each repeat a 429 under a rate of two in 300 ms', async () => {
        const api = http.extend({ use: [queue, retry], baseUrl: origin, queue: { rate: { count: 2, per: 300 } } });
        const started = Date.now();

        const requests = [1, 2].map((id) => api.get<string>(`/users/${id}`).retry({ limit: 1, delay: 0 }));

        const results = await Promise.all(requests);

        const elapsed = Date.now() - started;

        expect(results.map(({ data }) => data)).toEqual(['ok', 'ok']);
        expect(arrivals).toHaveLength(4);
        // The two retries wait until the first two attempts leave the window
        expect(elapsed).toBeGreaterThanOrEqual(290);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
