import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should give an error that JSON.stringify turns into its name, status, URL and data', () => {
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
        const { error } = await http.get<unknown, { message: string }>(`${origin}/users/42`);

        const json: unknown = JSON.parse(JSON.stringify(error));

        expect(json).toEqual({
            name: 'HttpError',
            message: '404 Not Found',
            status: 404,
            url: `${origin}/users/42`,
            data: { message: 'User not found' },
        });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
