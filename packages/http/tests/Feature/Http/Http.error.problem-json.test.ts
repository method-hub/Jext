import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should decode the error body into error.data', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('{"title":"Invalid email","status":422}', {
            status: 422,
            headers: { 'Content-Type': 'application/problem+json' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the server answers 422 with application/problem+json', async () => {
        const { data, error } = await http.send<{ id: number }, { title: string; status: number }>(`${origin}/users`);

        expect(data).toBeNull();
        expect(error?.status).toBe(422);
        expect(error?.data).toEqual({ title: 'Invalid email', status: 422 });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
