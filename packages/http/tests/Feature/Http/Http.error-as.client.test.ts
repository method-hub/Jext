import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should decode a JSON error sent as text/plain', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('{"message":"Not found"}', { status: 404 });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the client created with extend sets errorAs', async () => {
        const client = http.extend({ errorAs: 'json' });

        const { error } = await client.get<unknown, { message: string }>(`${origin}/users/1`);

        expect(error?.data?.message).toBe('Not found');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
