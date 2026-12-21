// @vitest-environment jsdom-with-fetch

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { html } from '@metapraxis/jext-http/html';

describe('http should decode the error body into error.data', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('<html><body><h1>Internal Server Error</h1></body></html>', {
            status: 500,
            headers: { 'Content-Type': 'text/html' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server answers 500 with an HTML page', async () => {
        const client = http.extend({ use: [html] });

        const { error } = await client.send<unknown, Document>(`${origin}/users`);

        expect(error?.status).toBe(500);
        expect(error?.data?.querySelector('h1')?.textContent).toBe('Internal Server Error');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
