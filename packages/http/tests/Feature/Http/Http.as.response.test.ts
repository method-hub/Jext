import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should give the Response itself with its body not read when as is response', () => {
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

    it('when the server sends application/json', async () => {
        const request = http.get<unknown>(`${origin}/users/1`).as('response');

        const { data } = await request;

        expect(data).toBeInstanceOf(Response);
        expect(data?.bodyUsed).toBe(false);
        expect(await data?.text()).toBe('{"id":1}');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
