import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should end the loop without an error', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
            // An endless log: the server never ends the response
            response.write('{"id":1}\n');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the signal aborts while the loop waits for the next line', async () => {
        const controller = new AbortController();
        const received: unknown[] = [];
        const lines = http
            .extend({ use: [ndjson] })
            .ndjson(`${origin}/logs`)
            .signal(controller.signal);

        for await (const line of lines) {
            received.push(line);
            setTimeout(() => controller.abort(), 10);
        }

        expect(received).toEqual([{ id: 1 }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
