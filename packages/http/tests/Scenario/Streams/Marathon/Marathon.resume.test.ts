/**
 * Scenario F1 · Marathon · invariant: resume
 *
 * What happens: a live feed sends 500 events with ids. The connection drops after every 50 events (a mobile network,
 * a load balancer with a short idle timeout). The server sets `retry: 10` and resumes from `Last-Event-ID`; after the
 * 500th event it ends the stream normally.
 *
 * What must hold: the app receives the ids 0 to 499 exactly once and in order, over 10 connections, and the loop ends
 * after the normal end of the stream.
 *
 * Why: a feed that loses or repeats events after a reconnect shows wrong prices, wrong chat history, wrong totals.
 *
 * Covers: HTTP-STR-03, HTTP-STR-09 · plugins: sse · issue #96
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';

describe('Marathon should resume a dropped feed without gaps or doubles', () => {
    const total = 500;
    const lastIds: (string | null)[] = [];
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const last = (request.headers['last-event-id'] as string | undefined) ?? null;
            const from = last === null ? 0 : Number(last) + 1;
            const until = Math.min(from + 50, total);

            lastIds.push(last);
            response.writeHead(200, { 'Content-Type': 'text/event-stream' });
            response.write('retry: 10\n\n');

            for (let id = from; id < until; id++) {
                response.write(`id: ${id}\ndata: event ${id}\n\n`);
            }

            if (until === total) {
                response.end();

                return;
            }

            // The drop: the chunked body never gets its end
            setTimeout(() => response.socket?.destroy(), 10);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/feed`;
    });

    it('when the connection drops after every 50 events', async () => {
        const api = http.extend({ use: [sse] });
        const ids: number[] = [];

        for await (const event of api.sse(url).reconnect({ retries: 3 })) {
            ids.push(Number(event.id));
        }

        console.log(`Marathon: ${ids.length} events over ${lastIds.length} connections`);
        expect(ids).toEqual(Array.from({ length: total }, (_, id) => id));
        expect(lastIds).toHaveLength(10);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
