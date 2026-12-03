import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http, HttpError } from '@metapraxis/jext-http';

describe('http should throw the HttpError of the response with unwrap', () => {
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

    it('when the response is 404', async () => {
        const request = http.get<{ id: number }, { message: string }>(`${origin}/users/42`);

        const unwrapped = request.unwrap();

        await expect(unwrapped).rejects.toBeInstanceOf(HttpError);
        await expect(unwrapped).rejects.toMatchObject({ status: 404, data: { message: 'User not found' } });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
