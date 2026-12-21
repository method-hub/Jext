import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should return the response next to the data', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(201, { 'Content-Type': 'application/json', Location: '/users/7', ETag: '"v1"' });
            response.end('{"id":7}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the request succeeds', async () => {
        const request = http.post<{ id: number }>(`${origin}/users`).body({ name: 'Alice' });

        const { data, response } = await request;

        expect(data).toEqual({ id: 7 });
        expect(response?.status).toBe(201);
        expect(response?.headers.get('Location')).toBe('/users/7');
        expect(response?.headers.get('ETag')).toBe('"v1"');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
