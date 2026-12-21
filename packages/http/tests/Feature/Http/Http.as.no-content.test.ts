import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return null data and no error', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response(null, { status: 204 });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when json is chosen and the server answers 204', async () => {
        const request = http.delete<{ id: number }>(`${origin}/users/1`).as('json');

        const result = await request;

        expect(result).toEqual({ data: null, error: null, response: expect.any(Response) as Response });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
