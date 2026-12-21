import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should throw an HttpError when the connection drops', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
            response.write('{"id":1}\n');
            setTimeout(() => response.socket?.destroy(), 20);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server breaks the stream after the first line', async () => {
        const received: unknown[] = [];
        const lines = http.extend({ use: [ndjson] }).ndjson(`${origin}/logs`);

        const reading = (async (): Promise<void> => {
            for await (const line of lines) {
                received.push(line);
            }
        })();

        await expect(reading).rejects.toMatchObject({
            name: 'HttpError',
            message: 'The NDJSON stream was interrupted',
        });
        expect(received).toEqual([{ id: 1 }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
