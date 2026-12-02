import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';

describe('http should return the bytes chosen with as', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('abc', { headers: { 'Content-Type': 'text/plain' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server sends text', async () => {
        const client = http.extend({ use: [binary] });

        const request = client.get<unknown>(`${origin}/file`).as('arrayBuffer');

        const { data } = await request;

        expect([...new Uint8Array(data ?? new ArrayBuffer(0))]).toEqual([97, 98, 99]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
