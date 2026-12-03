import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('http.sse should not send Last-Event-ID on the reconnect', () => {
    let server: Server;
    let origin: string;
    const received: (string | null)[] = [];

    beforeAll(async () => {
        server = createServer((request, response) => {
            received.push((request.headers['last-event-id'] as string | undefined) ?? null);
            response.writeHead(200, { 'Content-Type': 'text/event-stream' });

            if (received.length === 1) {
                // The first connection drops after its block
                response.write('id: 5\ndata: a\n\nid\n\n', () => setTimeout(() => response.destroy(), 20));

                return;
            }

            response.end('data: done\n\n');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server cleared the id with an empty id: before the drop', async () => {
        const client = http.extend({ use: [sse] });
        const events: ServerEvent[] = [];
        const stream = client.sse(`${origin}/events`).reconnect({ retries: 1, delay: 0 });

        for await (const event of stream) {
            events.push(event);
        }

        expect(received).toEqual([null, null]);
        expect(events.at(-1)?.data).toBe('done');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
