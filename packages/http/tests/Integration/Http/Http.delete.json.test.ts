import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import Bootstrap from '@Http/Bootstrap';

interface Echo {
    method: string;
    url: string;
    contentType: string | null;
    body: string;
}

/**
 * The server answers every request with what it received, so the test sees the request as it went over the wire.
 */
describe('Http.delete should send a JSON body to a local server', () => {
    let server: Server;
    let url: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const chunks: Buffer[] = [];

            request.on('data', (chunk: Buffer) => chunks.push(chunk));
            request.on('end', () => {
                const echo: Echo = {
                    method: request.method ?? '',
                    url: request.url ?? '',
                    contentType: request.headers['content-type'] ?? null,
                    body: Buffer.concat(chunks).toString(),
                };

                response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(echo));
            });
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/users`;
    });

    it('when the body is set with the chain', async () => {
        const http = new Bootstrap().init();
        const request = http.delete<Echo>(url).body({ password: 'secret' });

        const { data } = await request;

        expect(data?.method).toBe('DELETE');
        expect(data?.contentType).toBe('application/json');
        expect(data?.body).toBe('{"password":"secret"}');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
