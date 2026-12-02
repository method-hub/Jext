import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';
import type { ServerEvent } from '@Http/Contract/ServerEvent';

describe('http should stream server events through http.sse', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('retry: 3000\nid: 9\nevent: tick\ndata: 1\n\n', {
            headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server answers with text/event-stream', async () => {
        const client = http.extend({ use: [sse] });
        const received: ServerEvent[] = [];
        const events = client.sse(`${origin}/events`);

        for await (const event of events) {
            received.push(event);
        }

        expect(received).toEqual([{ event: 'tick', data: '1', id: '9', retry: 3000 }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
