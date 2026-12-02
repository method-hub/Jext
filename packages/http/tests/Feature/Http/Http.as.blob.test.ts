import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';

describe('http should return a Blob chosen with as', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('{"id":1}', { headers: { 'Content-Type': 'application/json' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server sends application/json', async () => {
        const client = http.extend({ use: [binary] });

        const request = client.get<unknown>(`${origin}/users/1`).as('blob');

        const { data } = await request;

        expect(data?.type).toBe('application/json');
        expect(await data?.text()).toBe('{"id":1}');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
