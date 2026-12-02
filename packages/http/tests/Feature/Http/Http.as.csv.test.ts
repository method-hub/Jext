import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should decode CSV rows chosen with as', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('id,name\n1,Alice', { headers: { 'Content-Type': 'application/octet-stream' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });

    it('when the server sends CSV as a binary stream', async () => {
        const { data } = await http.get<unknown>(`${origin}/report`).as('csv');

        expect(data).toEqual([
            ['id', 'name'],
            ['1', 'Alice'],
        ]);
    });
});
