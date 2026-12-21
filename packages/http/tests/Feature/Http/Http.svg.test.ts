import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { xml } from '@metapraxis/jext-http/xml';

describe('http should return SVG as an XML object, not as an image', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response('<svg width="10"></svg>', { headers: { 'Content-Type': 'image/svg+xml' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is image/svg+xml', async () => {
        const client = http.extend({ use: [xml] });

        const { data } = await client.send<{ svg: string }>(`${origin}/icon.svg`);

        expect(data).toEqual({ svg: '' });
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
