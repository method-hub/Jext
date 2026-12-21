import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return an error for a body that is not in the chosen format', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('<html><body>Login</body></html>', { headers: { 'Content-Type': 'text/html' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when json is chosen and the server sends HTML', async () => {
        const request = http.get<{ id: number }>(`${origin}/users/1`).as('json');

        const { data, error } = await request;

        expect(data).toBeNull();
        expect(error?.message).toBe('The response body could not be decoded');
        expect(error?.cause).toHaveProperty('name', 'SyntaxError');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
