import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { ndjson } from '@metapraxis/jext-http/ndjson';

describe('http should return NDJSON as an array', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('{"id":1}\n{"id":2}', { headers: { 'Content-Type': 'application/x-ndjson' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is application/x-ndjson', async () => {
        const client = http.extend({ use: [ndjson] });

        const { data } = await client.send<Array<{ id: number }>>(`${origin}/events`);

        expect(data).toEqual([{ id: 1 }, { id: 2 }]);
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
