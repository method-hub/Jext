import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';

describe('http should return CSV as rows', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('id,name\n1,Alice', { headers: { 'Content-Type': 'text/csv' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is text/csv', async () => {
        const client = http.extend({ use: [csv] });

        const { data } = await client.send<string[][]>(`${origin}/data.csv`);

        expect(data).toEqual([
            ['id', 'name'],
            ['1', 'Alice'],
        ]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
