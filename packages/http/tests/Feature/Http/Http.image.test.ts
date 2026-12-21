import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { http } from '@metapraxis/jext-http';
import { binary } from '@metapraxis/jext-http/binary';

describe('http should return an image as a Blob', () => {
    let server: Server;
    let origin: string;

    beforeAll(async () => {
        const reply = new Response(new Uint8Array([137, 80, 78, 71]), { headers: { 'Content-Type': 'image/png' } });
        const payload = Buffer.from(await reply.arrayBuffer());

        server = createServer((_request, response) => {
            response.writeHead(reply.status, Object.fromEntries(reply.headers));
            response.end(payload);
        });

        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    it('when Content-Type is image/png', async () => {
        const client = http.extend({ use: [binary] });

        const { data } = await client.send<Blob>(`${origin}/logo.png`);

        expect(data).toBeInstanceOf(Blob);
        expect(data?.type).toBe('image/png');
    });

    afterAll(async () => {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
    });
});
