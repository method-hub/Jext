/**
 * Scenario B2 · RateLimit · invariant: window
 *
 * What happens: an API allows 10 requests per sliding 500 ms. The app sends 60 GETs through a client with
 * `queue: { rate: { count: 10, per: 500 } }` and retries. The server answers the first attempt of every third request
 * with 429 and `Retry-After: 0`, so retries happen while the queue is busy.
 *
 * What must hold: in any 500 ms window the server receives at most 10 requests, retries included (issue #94), and
 * every request ends with data.
 *
 * Why: the rate of the queue is the promise the app makes to the API; a retry that skips it gets the client banned.
 *
 * Covers: HTTP-REL-15, HTTP-REL-02 · plugins: queue, retry · issue #94
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { queue } from '@metapraxis/jext-http/queue';
import { retry } from '@metapraxis/jext-http/retry';

describe('RateLimit should never let more requests through than the window allows', () => {
    const count = 10;
    const per = 500;
    const arrivals: number[] = [];
    const refused = new Set<number>();
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const id = Number(request.url?.split('/').pop());

            arrivals.push(performance.now());

            // The first attempt of every third request is refused; its retry gets through
            if (id % 3 === 0 && !refused.has(id)) {
                refused.add(id);
                response.writeHead(429, { 'Retry-After': '0' }).end();

                return;
            }

            response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ url: request.url }));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/items`;
    });

    it('when every third answer is a 429 and retries run under the rate limit', async () => {
        const api = http.extend({
            use: [queue, retry],
            queue: { rate: { count, per } },
            retry: { limit: 3, delay: 0 },
        });
        const requests = Array.from({ length: 60 }, (_, id) => api.get<{ url: string }>(`${url}/${id}`));

        const results = await Promise.all(requests);

        // The most arrivals in any window of `per` ms, less 50 ms: a new connection reaches the server a few ms late
        const busiest = Math.max(
            ...arrivals.map((start) => arrivals.filter((at) => at >= start && at < start + per - 50).length)
        );

        console.log(`RateLimit: ${arrivals.length} requests, busiest window ${busiest} (limit ${count})`);
        expect(results.filter(({ error }) => error)).toEqual([]);
        expect(busiest).toBeLessThanOrEqual(count);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
