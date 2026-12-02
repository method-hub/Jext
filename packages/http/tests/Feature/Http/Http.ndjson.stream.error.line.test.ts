import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should give the lines before a broken one, then throw an HttpError', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
            response.end('{"id":1}\nnot json\n{"id":3}\n');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a line is not JSON', async () => {
        const received: unknown[] = [];
        const lines = http.extend({ use: [ndjson] }).ndjson(`${origin}/logs`);

        const reading = (async (): Promise<void> => {
            for await (const line of lines) {
                received.push(line);
            }
        })();

        await expect(reading).rejects.toMatchObject({
            name: 'HttpError',
            message: 'The NDJSON line could not be decoded',
        });
        expect(received).toEqual([{ id: 1 }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
