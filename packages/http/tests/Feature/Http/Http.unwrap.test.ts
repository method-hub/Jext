import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should give the data alone with unwrap', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((request, response) => {
            const found = request.url === '/users/1';

            response.writeHead(found ? 200 : 404, { 'Content-Type': 'application/json' });
            response.end(found ? '{"id":1}' : '{"message":"User not found"}');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when the response is 2xx', async () => {
        const request = http.get<{ id: number }>(`${origin}/users/1`);

        const user = await request.unwrap();

        expect(user).toEqual({ id: 1 });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
