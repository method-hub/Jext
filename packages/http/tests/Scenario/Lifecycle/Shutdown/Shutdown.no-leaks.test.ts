/**
 * Scenario G1 · Shutdown · invariant: no-leaks
 *
 * What happens: an app with every plugin is busy: requests wait in the queue, one waits 30 s between retries, one
 * waits for headers, one reads a slow body, an SSE stream with reconnects and an NDJSON stream are open. The app
 * shuts down and aborts everything with one signal.
 *
 * What must hold: 200 ms later the process has no more timers than before the work began (no retry, rate or
 * reconnect timer of jext is left behind, issue #98), and the server sees every connection closed. Sockets are
 * counted on the server: Node keeps a closed socket of fetch in its own list for a while, with plain fetch as well.
 *
 * Why: a timer left after an abort keeps a Node process from exiting and a serverless function billed; in a tab it
 * keeps work running for a page that is gone.
 *
 * Covers: HTTP-REL-11, HTTP-STR-10 · plugins: queue, retry, sse, ndjson · issue #98
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';
import { queue } from '@metapraxis/jext-http/queue';
import { retry } from '@metapraxis/jext-http/retry';
import { sse } from '@metapraxis/jext-http/sse';

describe('Shutdown should leave no timer or socket after one abort', () => {
    let server: Server;
    let url: string;
    let open = 0;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const path = request.url ?? '';

            open += 1;
            request.on('close', () => (open -= 1));

            if (path.startsWith('/busy')) {
                // Connection: close, so the finished 503 leaves no idle keep-alive socket in the pool of fetch
                response.writeHead(503, { 'Retry-After': '30', Connection: 'close' }).end();
            } else if (path.startsWith('/slow-body')) {
                response.writeHead(200, { 'Content-Type': 'application/json' }).write('[');
            } else if (path.startsWith('/events')) {
                response.writeHead(200, { 'Content-Type': 'text/event-stream' }).write('retry: 50\ndata: hello\n\n');
            } else if (path.startsWith('/lines')) {
                response.writeHead(200, { 'Content-Type': 'application/x-ndjson' }).write('{"id":1}\n');
            }
            // /hang: no answer at all
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the app aborts everything it has in flight at once', async () => {
        const timers = (): number => process.getActiveResourcesInfo().filter((name) => name === 'Timeout').length;
        const before = timers();
        const shutdown = new AbortController();
        const { signal } = shutdown;
        const api = http.extend({
            use: [queue, retry, sse, ndjson],
            queue: { limit: 4, rate: { count: 5, per: 1000 } },
        });
        const drain = async (stream: AsyncIterable<unknown>): Promise<void> => {
            try {
                for await (const _item of stream) {
                    // read until the abort
                }
            } catch {
                // the abort ends the loop with an error
            }
        };
        const work = [
            api.get(`${url}/busy`).retry(3).signal(signal),
            api.get(`${url}/hang/1`).signal(signal),
            api.get(`${url}/slow-body`).signal(signal),
            ...Array.from({ length: 8 }, (_, id) => api.get(`${url}/hang/queued/${id}`).signal(signal)),
            drain(api.sse(`${url}/events`).reconnect(5).signal(signal)),
            drain(api.ndjson(`${url}/lines`).signal(signal)),
        ];

        await new Promise((resolve) => setTimeout(resolve, 300));

        shutdown.abort();
        await Promise.all(work);

        await new Promise((resolve) => setTimeout(resolve, 200));
        const after = timers();

        console.log(`Shutdown: timers ${before} → ${after}, ${open} connections open on the server`);
        expect(after).toBeLessThanOrEqual(before);
        expect(open).toBe(0);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
