import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should build the query and decode the answer', () => {
    let server: Server;
    let origin: string;
    let path: string | undefined;

    beforeAll(async () => {
        server = createServer((request, response) => {
            path = request.url;
            response.writeHead(200, { 'Content-Type': 'application/json' }).end('[{"id":1}]');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });

    it('when query parameters are chained', async () => {
        const { data } = await http.get<Array<{ id: number }>>(`${origin}/users`).query({ tags: ['a', 'b'], page: 2 });

        expect(path).toBe('/users?tags=a&tags=b&page=2');
        expect(data).toEqual([{ id: 1 }]);
    });
});
