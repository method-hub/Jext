/**
 * Scenario G3 · Soak · invariant: memory
 *
 * What happens: a long-lived page or server process sends 30 000 GETs to different URLs through one client with the
 * plugins that keep state: `cache`, `dedupe`, `retry`, `queue` and `hooks`. Every tenth answer is a 503 that is
 * retried.
 *
 * What must hold: after a garbage collection the heap grows by less than 20 MB between request 10 000 and request
 * 30 000, and the process has no more timers than before: state that each request leaves behind is bounded.
 *
 * Why: a client that keeps something per URL forever is a memory leak that kills a tab after a day or a server after
 * a week.
 *
 * Covers: HTTP-REL-07, HTTP-NFR-03 · plugins: cache, dedupe, retry, queue, hooks
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { http } from '@metapraxis/jext-http';
import { cache } from '@metapraxis/jext-http/cache';
import { dedupe } from '@metapraxis/jext-http/dedupe';
import { hooks } from '@metapraxis/jext-http/hooks';
import { queue } from '@metapraxis/jext-http/queue';
import { retry } from '@metapraxis/jext-http/retry';

describe('Soak should keep memory bounded over many requests', () => {
    const total = 30_000;
    let server: Server;
    let url: string;
    let served = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            served += 1;

            if (served % 10 === 0) {
                response.writeHead(503).end();

                return;
            }

            response
                .writeHead(200, { 'Content-Type': 'application/json' })
                .end(JSON.stringify({ url: request.url, items: [1, 2, 3] }));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when thirty thousand different URLs go through one stateful client', async () => {
        setFlagsFromString('--expose-gc');
        const gc = runInNewContext('gc') as () => void;
        const heap = (): number => {
            gc();

            return process.memoryUsage().heapUsed;
        };
        const timers = (): number => process.getActiveResourcesInfo().filter((name) => name === 'Timeout').length;
        const before = timers();
        const api = http.extend({
            use: [cache, dedupe, retry, queue, hooks],
            cache: { ttl: 60_000 },
            dedupe: true,
            retry: { limit: 2, delay: 1 },
            queue: { limit: 50 },
            hooks: { beforeRequest: [({ url: target, init }) => ({ url: target, init })] },
        });
        const send = async (from: number, to: number): Promise<void> => {
            for (let batch = from; batch < to; batch += 500) {
                await Promise.all(
                    Array.from({ length: 500 }, (_, offset) => api.get(`${url}/items/${batch + offset}`))
                );
            }
        };

        await send(0, 10_000);
        const warm = heap();

        await send(10_000, total);

        const grown = Math.round((heap() - warm) / 1024 / 1024);
        const after = timers();

        console.log(`Soak: ${served} requests served, heap +${grown} MB, timers ${before} → ${after}`);
        expect(grown).toBeLessThan(20);
        expect(after).toBeLessThanOrEqual(before);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
