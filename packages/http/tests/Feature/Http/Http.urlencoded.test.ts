import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { form } from '@metapraxis/jext-http/form';

describe('http should return URLSearchParams', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('name=Alice', {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is application/x-www-form-urlencoded', async () => {
        const client = http.extend({ use: [form] });

        const { data } = await client.send<URLSearchParams>(`${origin}/encoded`);

        expect(data?.get('name')).toBe('Alice');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
