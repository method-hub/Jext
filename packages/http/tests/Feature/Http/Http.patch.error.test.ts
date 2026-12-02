import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return the decoded error body', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('{"field":"email"}', {
            status: 422,
            headers: { 'Content-Type': 'application/json' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when a PATCH request is rejected with 422', async () => {
        const request = http.patch<{ id: number }, { field: string }>(`${origin}/users/7`).body({ email: 'x' });

        const { data, error } = await request;

        expect(data).toBeNull();
        expect(error?.status).toBe(422);
        expect(error?.data).toEqual({ field: 'email' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
