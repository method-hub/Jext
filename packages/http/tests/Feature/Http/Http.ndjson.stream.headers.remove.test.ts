import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should not send a header of the client the stream sets to undefined', () => {
    let server: Server;
    let origin: string;
    let received: IncomingHttpHeaders;

    beforeAll(async () => {
        server = createServer((request, response) => {
            received = request.headers;
            response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
            response.end('{"row":1}\n');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the headers option removes the Authorization of the client', async () => {
        const api = http.extend({ headers: { Authorization: 'Bearer secret', 'X-Trace': '1' }, use: [ndjson] });
        // eslint-disable-next-line no-undefined -- undefined is the input under test
        const stream = api.ndjson(`${origin}/export`, { headers: { authorization: undefined } });

        for await (const item of stream) {
            void item;
        }

        expect(received).not.toHaveProperty('authorization');
        expect(received).toHaveProperty('x-trace', '1');
        expect(received).toHaveProperty('accept', 'application/x-ndjson');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
