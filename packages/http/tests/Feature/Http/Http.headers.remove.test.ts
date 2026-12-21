import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should not send a header of the client the request sets to undefined', () => {
    let server: Server;
    let origin: string;
    let received: IncomingHttpHeaders;

    beforeAll(async () => {
        server = createServer((request, response) => {
            received = request.headers;
            response.writeHead(200, { 'Content-Type': 'application/json' });
            response.end('{"ok":true}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the request removes the Authorization of the client', async () => {
        const api = http.extend({ headers: { Authorization: 'Bearer secret', 'X-Trace': '1' } });
        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const request = api.get<{ ok: boolean }>(`${origin}/stats`).headers({ authorization: undefined });

        await request;

        expect(received).not.toHaveProperty('authorization');
        expect(received).toHaveProperty('x-trace', '1');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
