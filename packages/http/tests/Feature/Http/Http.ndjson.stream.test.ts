import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should give each line while the response is still arriving', () => {
    let server: Server;
    let origin: string;
    let release: () => void;

    beforeAll(async () => {
        const released = new Promise<void>((resolve) => {
            release = resolve;
        });

        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
            // The first line, and half of the second: the rest waits until the client has read the first value
            response.write('{"id":1}\n{"id"');
            void released.then(() => response.end(':2}\n'));
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server writes the lines in parts and waits for the client', async () => {
        const received: { id: number }[] = [];
        const lines = http.extend({ use: [ndjson] }).ndjson<{ id: number }>(`${origin}/logs`);

        for await (const line of lines) {
            received.push(line);
            release();
        }

        expect(received).toEqual([{ id: 1 }, { id: 2 }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
