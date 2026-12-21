import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { csv } from '@metapraxis/jext-http/csv';

describe('http should return TSV as rows', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('id\tname\n1\tAlice', {
            headers: { 'Content-Type': 'text/tab-separated-values' },
        });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is text/tab-separated-values', async () => {
        const client = http.extend({ use: [csv] });

        const { data } = await client.send<string[][]>(`${origin}/data.tsv`);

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
