import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { xml } from '@metapraxis/jext-http/xml';

describe('http should return XML as an object', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('<root><id>1</id></root>', { headers: { 'Content-Type': 'application/xml' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is application/xml', async () => {
        const client = http.extend({ use: [xml] });

        const { data } = await client.send<{ root: { id: number } }>(`${origin}/data.xml`);

        expect(data).toEqual({ root: { id: 1 } });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
