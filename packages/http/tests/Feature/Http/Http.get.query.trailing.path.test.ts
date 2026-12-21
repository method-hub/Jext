import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';

describe('http should send the query after a path that ends with &', () => {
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

    it('when the URL has no query yet', async () => {
        const request = http.get<Array<{ id: number }>>(`${origin}/items&`).query({ page: 1 });

        const { data } = await request;

        expect(path).toBe('/items&?page=1');
        expect(data).toEqual([{ id: 1 }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
