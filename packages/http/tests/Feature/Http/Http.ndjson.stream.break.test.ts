import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should close the connection', () => {
    let server: Server;
    let origin: string;
    let closed: Promise<void>;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            closed = new Promise((resolve) => {
                response.on('close', () => resolve());
            });
            response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
            // An endless log: the server never ends the response
            response.write('{"id":1}\n');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the loop breaks after the first value', async () => {
        const received: unknown[] = [];
        const lines = http.extend({ use: [ndjson] }).ndjson(`${origin}/logs`);

        for await (const line of lines) {
            received.push(line);
            break;
        }

        await closed;
        expect(received).toEqual([{ id: 1 }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
