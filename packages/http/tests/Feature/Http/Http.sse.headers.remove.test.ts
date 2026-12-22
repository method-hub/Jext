import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { sse } from '@metapraxis/jext-http/sse';

describe('http.sse should not send a header of the client the stream sets to undefined', () => {
    let server: Server;
    let origin: string;
    let received: IncomingHttpHeaders;

    beforeAll(async () => {
        server = createServer((request, response) => {
            received = request.headers;
            response.writeHead(200, { 'Content-Type': 'text/event-stream' });
            response.end('data: tick\n\n');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when .headers() removes the Authorization of the client', async () => {
        const api = http.extend({ headers: { Authorization: 'Bearer secret', 'X-Trace': '1' }, use: [sse] });
        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const stream = api.sse(`${origin}/events`).headers({ authorization: undefined });

        for await (const item of stream) {
            void item;
        }

        expect(received).not.toHaveProperty('authorization');
        expect(received).toHaveProperty('x-trace', '1');
        expect(received).toHaveProperty('accept', 'text/event-stream');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
