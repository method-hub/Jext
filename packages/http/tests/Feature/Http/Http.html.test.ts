// @vitest-environment jsdom-with-fetch

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { html } from '@metapraxis/jext-http/html';

describe('http should return a Document', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('<html lang="en"><body><p>Hello</p></body></html>', {
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is text/html', async () => {
        const client = http.extend({ use: [html] });

        const { data } = await client.send<Document>(`${origin}/page`);

        expect(data?.querySelector('p')?.textContent).toBe('Hello');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
