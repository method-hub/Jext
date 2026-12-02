import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { collection, http } from '../../../packages/jext/index';
import { csv } from '../../../packages/jext/plugins/csv';

describe('Jext.plugins should install an http plugin imported from the aggregator', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        server = createServer((_request, response) => {
            response.writeHead(200, { 'Content-Type': 'text/csv' });
            response.end('id,name\n1,Alice\n2,Bob');
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when @metapraxis/jext/csv is given to extend() and the rows go into a collection', async () => {
        const request = http.extend({ baseUrl: origin, use: [csv] }).get<string[][]>('/users.csv');

        const { data } = await request;

        expect(collection(data ?? []).value).toEqual([
            ['id', 'name'],
            ['1', 'Alice'],
            ['2', 'Bob'],
        ]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
