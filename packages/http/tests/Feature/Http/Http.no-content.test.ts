import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return null', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response(null, { status: 204, headers: { 'Content-Type': 'application/json' } });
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

    it('when the status is 204 even though Content-Type says JSON', async () => {
        const { data } = await http.send<null>(`${origin}/items/1`, { method: 'DELETE' });

        expect(data).toBeNull();
    });
});
