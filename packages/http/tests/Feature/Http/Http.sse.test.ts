import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('http should return an async iterable of events', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('data: tick\n\n', { headers: { 'Content-Type': 'text/event-stream' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is text/event-stream', async () => {
        const client = http.extend({ use: [sse] });

        const { data: events } = await client.send<AsyncIterable<ServerEvent>>(`${origin}/events`);
        const received: ServerEvent[] = [];

        for await (const event of events ?? []) {
            received.push(event);
        }

        expect(received).toEqual([{ event: 'message', data: 'tick', id: '', retry: null }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
