import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';

describe('http should open the stream of events through the fetch of the client', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/event-stream' });
            response.end(`data: ${String(request.headers['x-trace'])}\n\n`);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the client has its own fetch', async () => {
        const traced = (url: string | Request, init: RequestInit): Promise<Response> =>
            fetch(url, { ...init, headers: { 'X-Trace': 'abc' } });
        const events = http.extend({ use: [sse], fetch: traced }).sse(`${origin}/events`);
        const received: string[] = [];

        for await (const event of events) {
            received.push(event.data);
        }

        expect(received).toEqual(['abc']);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
