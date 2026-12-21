/**
 * Scenario F2 · Firehose · invariant: backpressure
 *
 * What happens: a server pushes 300 000 SSE events as fast as it can (a market feed, a log stream). The app is slower:
 * after every 1 000 events it yields to the event loop for a millisecond, as a page that renders does.
 *
 * What must hold: the app gets every event, and the heap grows by less than 64 MB: the stream waits for the reader
 * instead of piling events up in memory.
 *
 * Why: without backpressure a fast feed fills the memory of a slow tab until the browser kills it.
 *
 * Covers: HTTP-STR-01, HTTP-STR-04 · plugins: sse
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';

describe('Firehose should deliver a fast feed to a slow reader without piling it up', () => {
    const total = 300_000;
    const padding = 'x'.repeat(200);
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            // The writes wait for drain: an async body inside a sync handler
            void (async (): Promise<void> => {
                response.writeHead(200, { 'Content-Type': 'text/event-stream' });

                for (let id = 0; id < total; id++) {
                    if (!response.write(`data: {"id":${id},"padding":"${padding}"}\n\n`)) {
                        await new Promise((resolve) => response.once('drain', resolve));
                    }
                }

                response.end();
            })();
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/firehose`;
    });

    it('when the reader pauses after every thousand events', async () => {
        const api = http.extend({ use: [sse] });
        const start = process.memoryUsage().heapUsed;
        let count = 0;
        let peak = 0;

        for await (const event of api.sse(url).json<{ id: number }>()) {
            count += event.data.id === count ? 1 : 0;

            if (count % 1000 === 0) {
                peak = Math.max(peak, process.memoryUsage().heapUsed - start);
                await new Promise((resolve) => setTimeout(resolve, 1));
            }
        }

        const megabytes = Math.round(peak / 1024 / 1024);

        console.log(`Firehose: ${count} events in order, heap peak +${megabytes} MB`);
        expect(count).toBe(total);
        expect(megabytes).toBeLessThan(64);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
