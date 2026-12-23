import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http.ndjson should decode the error body with the errorAs of the client', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(404, { 'Content-Type': 'text/plain' });
            response.end('{"reason":"gone"}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server answers 404 with JSON sent as text/plain', async () => {
        const lines = http.extend({ use: [ndjson], errorAs: 'json' }).ndjson(`${origin}/logs`);

        const reading = (async (): Promise<void> => {
            for await (const line of lines) {
                void line;
            }
        })();

        await expect(reading).rejects.toMatchObject({ name: 'HttpError', status: 404, data: { reason: 'gone' } });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
